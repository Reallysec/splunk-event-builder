use serde::{Deserialize, Serialize};

// ─── Types ────────────────────────────────────────────────────────────────────

#[derive(Debug, Serialize, Deserialize)]
pub struct HecEvent {
    pub index: String,
    pub sourcetype: String,
    pub host: String,
    pub source: String,
    pub event: String,
}

/// The interface turns `kind` into text in the user's language; `detail` is shown as it is.
#[derive(Debug, Serialize)]
pub struct CommandError {
    pub kind: ErrorKind,
    pub detail: String,
}

#[derive(Debug, Serialize, PartialEq)]
#[serde(rename_all = "camelCase")]
pub enum ErrorKind {
    /// No answer from the server
    Connect,
    /// No answer over HTTPS with certificate verification on
    ConnectVerified,
    /// The server answered with an error
    Rejected,
}

// ─── HTTP client ──────────────────────────────────────────────────────────────

/// Certificates are only left unchecked when the user has turned verification off.
fn http_client(verify_ssl: bool, timeout_secs: u64) -> Result<reqwest::Client, CommandError> {
    reqwest::Client::builder()
        .danger_accept_invalid_certs(!verify_ssl)
        .timeout(std::time::Duration::from_secs(timeout_secs))
        .build()
        .map_err(|e| connect_error(e, verify_ssl))
}

/// reqwest hides the TLS reason in the error's source chain, so include all of it.
fn connect_error(err: reqwest::Error, verify_ssl: bool) -> CommandError {
    let mut detail = err.to_string();
    let mut source = std::error::Error::source(&err);
    while let Some(cause) = source {
        detail.push_str(&format!(": {}", cause));
        source = cause.source();
    }
    let verified = verify_ssl && err.is_connect() && err.url().is_some_and(|u| u.scheme() == "https");
    CommandError {
        kind: if verified { ErrorKind::ConnectVerified } else { ErrorKind::Connect },
        detail,
    }
}

async fn rejected(resp: reqwest::Response) -> CommandError {
    let status = resp.status();
    let body = resp.text().await.unwrap_or_default();
    CommandError { kind: ErrorKind::Rejected, detail: format!("HTTP {} {}", status, body).trim_end().into() }
}

// ─── Commands ─────────────────────────────────────────────────────────────────

/// Test connectivity to Splunk REST API (port 8089)
#[tauri::command]
pub async fn test_splunk_connection(url: String, token: String, verify_ssl: bool) -> Result<(), CommandError> {
    let endpoint = format!("{}/services/server/info?output_mode=json", url.trim_end_matches('/'));
    let resp = http_client(verify_ssl, 10)?
        .get(&endpoint)
        .header("Authorization", format!("Bearer {}", token))
        .send()
        .await
        .map_err(|e| connect_error(e, verify_ssl))?;

    if resp.status().is_success() {
        Ok(())
    } else {
        Err(rejected(resp).await)
    }
}

/// Test the HEC URL and token (port 8088) without indexing anything
#[tauri::command]
pub async fn test_hec_connection(url: String, token: String, verify_ssl: bool) -> Result<(), CommandError> {
    let endpoint = format!("{}/services/collector/event", url.trim_end_matches('/'));
    let resp = http_client(verify_ssl, 10)?
        .post(&endpoint)
        .header("Authorization", format!("Splunk {}", token))
        .body("")
        .send()
        .await
        .map_err(|e| connect_error(e, verify_ssl))?;

    let status = resp.status();
    let body = resp.text().await.unwrap_or_default();
    if accepts_token(&body) {
        Ok(())
    } else {
        Err(CommandError { kind: ErrorKind::Rejected, detail: format!("HTTP {} {}", status, body) })
    }
}

/// HEC checks the token before the body, so an empty request with a valid token
/// is answered with code 5, "No data".
fn accepts_token(body: &str) -> bool {
    serde_json::from_str::<serde_json::Value>(body).is_ok_and(|v| v["code"] == 5)
}

/// Send a batch of events via HTTP Event Collector (port 8088)
#[tauri::command]
pub async fn send_hec_events(
    hec_url: String,
    hec_token: String,
    verify_ssl: bool,
    events: Vec<HecEvent>,
) -> Result<(), CommandError> {
    let client = http_client(verify_ssl, 30)?;

    // HEC batch: newline-delimited JSON objects
    let batch = events
        .iter()
        .map(|e| serde_json::to_string(e).unwrap_or_default())
        .collect::<Vec<_>>()
        .join("\n");

    let endpoint = format!(
        "{}/services/collector/event",
        hec_url.trim_end_matches('/')
    );

    let resp = client
        .post(&endpoint)
        .header("Authorization", format!("Splunk {}", hec_token))
        .header("Content-Type", "application/json")
        .body(batch)
        .send()
        .await
        .map_err(|e| connect_error(e, verify_ssl))?;

    if resp.status().is_success() {
        Ok(())
    } else {
        Err(rejected(resp).await)
    }
}

#[cfg(test)]
mod tests {
    use super::accepts_token;

    #[test]
    fn only_no_data_means_the_hec_token_is_accepted() {
        assert!(accepts_token(r#"{"text":"No data","code":5}"#));
        assert!(!accepts_token(r#"{"text":"Invalid token","code":4}"#));
        assert!(!accepts_token(r#"{"text":"Token disabled","code":1}"#));
        assert!(!accepts_token(r#"{"text":"Data channel is missing","code":10}"#));
        assert!(!accepts_token("<html>404 Not Found</html>"));
        assert!(!accepts_token(""));
    }
}
