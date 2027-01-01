import { Stanza } from "../types";

export const STANZAS: Stanza[] = [
  // ── Linux ────────────────────────────────────────────────
  { name: "linux_syslog.log",          sourcetype: "syslog",                   index: "linux",         category: "Linux",        categoryIcon: "🐧" },
  { name: "linux_auth.log",            sourcetype: "linux_secure",             index: "linux",         category: "Linux",        categoryIcon: "🐧" },
  { name: "linux_audit.log",           sourcetype: "linux:audit",              index: "linux",         category: "Linux",        categoryIcon: "🐧" },
  // ── Windows ──────────────────────────────────────────────
  { name: "windows_security.log",      sourcetype: "WinEventLog:Security",     index: "windows",       category: "Windows",      categoryIcon: "🪟" },
  { name: "windows_system.log",        sourcetype: "WinEventLog:System",       index: "windows",       category: "Windows",      categoryIcon: "🪟" },
  { name: "windows_application.log",   sourcetype: "WinEventLog:Application",  index: "windows",       category: "Windows",      categoryIcon: "🪟" },
  // ── Network ──────────────────────────────────────────────
  { name: "cisco_asa.log",             sourcetype: "cisco:asa",                index: "network",       category: "Network",      categoryIcon: "🌐" },
  { name: "palo_alto_traffic.log",     sourcetype: "pan:traffic",              index: "network",       category: "Network",      categoryIcon: "🌐" },
  { name: "f5_bigip_access.log",       sourcetype: "f5:bigip:ltm:access",      index: "network",       category: "Network",      categoryIcon: "🌐" },
  { name: "fortigate_traffic.log",     sourcetype: "fgt_traffic",              index: "network",       category: "Network",      categoryIcon: "🌐" },
  { name: "checkpoint_firewall.log",   sourcetype: "cp_log",                   index: "network",       category: "Network",      categoryIcon: "🌐" },
  { name: "cisco_meraki.log",          sourcetype: "cisco:meraki",             index: "network",       category: "Network",      categoryIcon: "🌐" },
  // ── Web ──────────────────────────────────────────────────
  { name: "apache_access.log",         sourcetype: "access_combined",          index: "web",           category: "Web",          categoryIcon: "🌍" },
  { name: "nginx_access.log",          sourcetype: "nginx:plus:kv",            index: "web",           category: "Web",          categoryIcon: "🌍" },
  { name: "web_error.log",             sourcetype: "apache:error",             index: "web",           category: "Web",          categoryIcon: "🌍" },
  // ── DNS ──────────────────────────────────────────────────
  { name: "bind_dns.log",              sourcetype: "named",                    index: "dns",           category: "DNS",          categoryIcon: "📡" },
  { name: "windows_dns.log",           sourcetype: "microsoft:dns",            index: "dns",           category: "DNS",          categoryIcon: "📡" },
  // ── VPN ──────────────────────────────────────────────────
  { name: "cisco_anyconnect.log",      sourcetype: "cisco:asa:vpn",            index: "vpn",           category: "VPN",          categoryIcon: "🔒" },
  { name: "paloalto_globalprotect.log",sourcetype: "pan:globalprotect",        index: "vpn",           category: "VPN",          categoryIcon: "🔒" },
  // ── Cloud ────────────────────────────────────────────────
  { name: "aws_cloudtrail.log",        sourcetype: "aws:cloudtrail",           index: "aws",           category: "Cloud",        categoryIcon: "☁️" },
  { name: "gcp_audit.log",             sourcetype: "google:gcp:audit",         index: "gcp",           category: "Cloud",        categoryIcon: "☁️" },
  // ── IDS ──────────────────────────────────────────────────
  { name: "suricata_alert.log",        sourcetype: "suricata",                 index: "ids",           category: "IDS",          categoryIcon: "🛡️" },
  // ── Email ────────────────────────────────────────────────
  { name: "postfix_mail.log",          sourcetype: "postfix:syslog",           index: "email",         category: "Email",        categoryIcon: "📧" },
  // ── O365 / Azure ─────────────────────────────────────────
  { name: "o365_audit.log",            sourcetype: "o365:management:activity", index: "o365",          category: "O365/Azure",   categoryIcon: "🏢" },
  { name: "azure_ad_signin.log",       sourcetype: "azure:aad:signin",         index: "o365",          category: "O365/Azure",   categoryIcon: "🏢" },
  // ── Database ─────────────────────────────────────────────
  { name: "mysql_audit.log",           sourcetype: "mysql:generalquery",       index: "database",      category: "Database",     categoryIcon: "🗄️" },
  { name: "postgresql_audit.log",      sourcetype: "postgresql",               index: "database",      category: "Database",     categoryIcon: "🗄️" },
  // ── Proxy ────────────────────────────────────────────────
  { name: "squid_proxy.log",           sourcetype: "squid",                    index: "proxy",         category: "Proxy",        categoryIcon: "🔀" },
  { name: "zscaler_web.log",           sourcetype: "zscalernss-web",           index: "proxy",         category: "Proxy",        categoryIcon: "🔀" },
  // ── Kubernetes ───────────────────────────────────────────
  { name: "k8s_audit.log",             sourcetype: "kube:apiserver:audit",     index: "kubernetes",    category: "Kubernetes",   categoryIcon: "⚓" },
  { name: "docker_events.log",         sourcetype: "docker:events",            index: "kubernetes",    category: "Kubernetes",   categoryIcon: "⚓" },
  // ── EDR ──────────────────────────────────────────────────
  { name: "crowdstrike_falcon.log",    sourcetype: "crowdstrike:falcon:json",  index: "edr",           category: "EDR",          categoryIcon: "🦅" },
  { name: "ms_defender.log",           sourcetype: "ms:defender:atp",          index: "edr",           category: "EDR",          categoryIcon: "🦅" },
  { name: "sentinelone.log",           sourcetype: "sentinelone:activity",     index: "edr",           category: "EDR",          categoryIcon: "🦅" },
  // ── Identity ─────────────────────────────────────────────
  { name: "okta_system_log.log",       sourcetype: "OktaIM2:log",              index: "identity",      category: "Identity",     categoryIcon: "🪪" },
  // ── Virtualization ───────────────────────────────────────
  { name: "vmware_esxi.log",           sourcetype: "vmware:esxi:syslog",       index: "virtualization",category: "Virtualization",categoryIcon: "💻" },
  // ── SaaS ─────────────────────────────────────────────────
  { name: "salesforce_event.log",      sourcetype: "salesforce:eventlogfile",  index: "saas",          category: "SaaS",         categoryIcon: "💼" },
  // ── Monitoring ───────────────────────────────────────────
  { name: "zabbix_alerts.log",         sourcetype: "zabbix:alerts",            index: "monitoring",    category: "Monitoring",   categoryIcon: "📊" },
  { name: "elasticsearch_server.log",  sourcetype: "elasticsearch:log",        index: "monitoring",    category: "Monitoring",   categoryIcon: "📊" },
  // ── ITSM ─────────────────────────────────────────────────
  { name: "servicenow_incident.log",   sourcetype: "snow:incident",            index: "itsm",          category: "ITSM",         categoryIcon: "🎫" },
  // ── PAM ──────────────────────────────────────────────────
  { name: "cyberark_epv.log",          sourcetype: "cyberark:epv:audit",       index: "pam",           category: "PAM",          categoryIcon: "🗝️" },
  { name: "vault_audit.log",           sourcetype: "hashicorp:vault:audit",    index: "pam",           category: "PAM",          categoryIcon: "🗝️" },
];

export const CATEGORIES = [...new Set(STANZAS.map((s) => s.category))];
