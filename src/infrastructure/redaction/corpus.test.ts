// @vitest-environment node
import { readFileSync } from "node:fs"
import path from "node:path"
import { beforeAll, describe, expect, it } from "vitest"
import { Redaction } from "@/domain/redaction/redaction"
import { loadEngine, type Engine } from "./engine"

/*
 * Whole texts of the kinds people paste. Every value in `gone` must leave, and
 * every piece in `stays` must come out as it went in.
 */
let engine: Engine
beforeAll(async () => {
  const file = path.join(import.meta.dirname, "redactor.wasm")
  engine = await loadEngine(new Uint8Array(readFileSync(file)))
})

const abc = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789"
const made = (n: number, salt = 3) => {
  let seed = (n * 131 + salt) % 2147483647
  return Array.from(
    { length: n },
    () => abc[(seed = (seed * 48271) % 2147483647) % abc.length]
  ).join("")
}
const jwt = `ey${"J"}hbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiJ9.${made(43)}`
const gh = "gh" + "p_" + made(36)
const npm = "np" + "m_" + made(36)
const gitlab = "gl" + "pat-" + made(20)
const sendgrid = "SG" + "." + made(22) + "." + made(43, 9)
const hf = "h" + "f_" + made(34)
const telegram = "123456789:" + "AA" + made(33)
const discord =
  "https://discord.com/api/web" + "hooks/123456789012345678/" + made(68)
const azure = made(86) + "=="
const bcrypt = "$2b$12$" + made(53)

interface Case {
  name: string
  text: string
  gone: string[]
  stays: string[]
}

const CASES: Case[] = [
  {
    name: "HAR export",
    text: `{"log":{"entries":[{"request":{"url":"https://a.com/x?token=HarUrlT0ken9","headers":[
{"name": "Authorization", "value": "Bearer HarB3arerAbCdEf"},
{"name":"cookie","value":"sessionid=HarSess10nXyZ; theme=dark"},
{"name":"x-csrf-token","value":"HarCsrf123456"},
{"name":"accept","value":"application/json"}]}}]}}`,
    gone: ["HarUrlT0ken9", "HarB3arerAbCdEf", "HarSess10nXyZ", "HarCsrf123456"],
    stays: ['"Bearer ', '"application/json"', "https://a.com/x?token="],
  },
  {
    name: "config files and commands",
    text: `spring.datasource.password=Sp0ng#Boot
<add key="ApiKey" value="Xm9qLmN8rTyUiOpAsDf"/>
<password>Xml-S3nha-99</password>
  apiKey: "yaml key with space"
'password' => 'Php-S3nha-1'
token := "g0-t0ken-value"
mysql -u root -pMySqlInline9 app
sshpass -p 'SshP4ssW0rd' ssh a@b
The password is Hunter2Extenso
Senha do usuário: Qw3rty!2026
a senha é Zx81spectrum`,
    gone: [
      "Sp0ng#Boot",
      "Xm9qLmN8rTyUiOpAsDf",
      "Xml-S3nha-99",
      "yaml key with space",
      "Php-S3nha-1",
      "g0-t0ken-value",
      "MySqlInline9",
      "SshP4ssW0rd",
      "Hunter2Extenso",
      "Qw3rty!2026",
      "Zx81spectrum",
    ],
    stays: ["mysql -u root", "ssh a@b", "<password>", "The password is "],
  },
  {
    name: "source code must come out untouched",
    text: `const token = getToken()
password: string;
apiKey?: string
secret: boolean
tokenExpiry: 3600000
"token_url": "https://auth.exemplo.com/oauth/token"
  secretKeyRef:
password_confirmation: form.password
token = response.token
Authorization: Bearer <token>
if (password === confirmPassword) return
const apiKey = import.meta.env.VITE_API_KEY
password = input("Password: ")
this.secret = secret;
token: tokens.refresh,
docker login --password-stdin
A senha é obrigatória. Your password is too short.
ipv6 2001:db8:85a3::8a2e:370:7334 mac 00:1A:2B:3C:4D:5E
git push -u origin master && ssh -p 2222 host && mkdir -p /var/log/app`,
    gone: [],
    stays: [],
  },
  {
    name: ".env file",
    text: `NODE_ENV=production
PORT=3000
DB_PASSWORD=p4ss-w0rd-longa
DB_PASS=Zq81kdLm
MYSQL_PWD='raiz secreta 9'
REDIS_URL=redis://:r3d1s-s3nha@cache:6379/0
JWT_SECRET=${made(32)}
SECRET_KEY_BASE=${made(64)}
APP_KEY=base64:${made(43)}=
ENCRYPTION_KEY="${made(32, 5)}"
AWS_SECRET_ACCESS_KEY=${made(40, 11)}
NPM_TOKEN=${npm}
GITLAB_TOKEN=${gitlab}
SENDGRID_API_KEY=${sendgrid}
HF_TOKEN=${hf}
TELEGRAM_BOT_TOKEN=${telegram}
PRIVATE_TOKEN: ${made(24)}
LOG_LEVEL=debug`,
    gone: [
      "p4ss-w0rd-longa",
      "Zq81kdLm",
      "raiz secreta 9",
      "r3d1s-s3nha",
      made(32),
      made(64),
      made(43),
      made(32, 5),
      made(40, 11),
      npm,
      gitlab,
      sendgrid,
      hf,
      telegram,
      made(24),
    ],
    stays: [
      "NODE_ENV=production",
      "PORT=3000",
      "LOG_LEVEL=debug",
      "DB_PASSWORD=",
    ],
  },
  {
    name: "JSON payload",
    text: `{"user":{"name":"x","email":"joao.silva+nf@empresa.com.br","cpf":52998224725,
"password":"Tr0ub4dor&3","senha":"abc","pin":"1234"},"accessToken":"${jwt}",
"refreshToken":"${made(40)}","clientSecret":"${made(30)}","apiKey":"${made(30, 2)}",
"private_key":"-----BEGIN PRIVATE KEY-----\\n${made(64)}\\n-----END PRIVATE KEY-----\\n",
"orderId":"550e8400-e29b-41d4-a716-446655440000","total":1999.9,"created_at":1767225600}`,
    gone: [
      "joao.silva",
      "52998224725",
      "Tr0ub4dor",
      jwt,
      made(40),
      made(30),
      made(30, 2),
      made(64),
    ],
    stays: [
      '"name":"x"',
      "550e8400-e29b-41d4-a716-446655440000",
      "1999.9",
      "1767225600",
    ],
  },
  {
    name: "curl and HTTP headers",
    text: `curl -u admin:S3nh4Forte https://api.exemplo.com/v1
curl -H 'Authorization: Bearer ${made(48)}' -H "apikey: ${made(36)}"
curl -H "x-auth-token: ${made(36, 4)}" --password hunter2hunter
> Proxy-Authorization: Basic dXNlcjpzZW5oYTEyMw==
< set-cookie: __Host-sess=${made(30)}; Path=/; HttpOnly; Secure
Cookie: a=1; connect.sid=s%3A${made(40)}`,
    gone: [
      "S3nh4Forte",
      made(48),
      made(36),
      made(36, 4),
      "hunter2hunter",
      "dXNlcjpzZW5oYTEyMw==",
      made(30),
      made(40),
    ],
    stays: ["curl -u admin:", "https://api.exemplo.com/v1", "HttpOnly; Secure"],
  },
  {
    name: "connection strings and webhooks",
    text: `Server=db;Database=app;User Id=sa;Password=Sql#2026!x;
mongodb+srv://app:M0ng0P%40ss@cluster0.abc.mongodb.net/db
amqp://svc:rabbit-s3cret@mq:5672
DefaultEndpointsProtocol=https;AccountName=conta;AccountKey=${azure};EndpointSuffix=core.windows.net
https://x.blob.core.windows.net/c/f?sv=2024-01-01&sig=${made(43)}%3D
${discord}
jdbc:postgresql://db/app?user=a&password=Jdbc-9s3nha
hash=${bcrypt}`,
    gone: [
      "Sql#2026!x",
      "M0ng0P%40ss",
      "rabbit-s3cret",
      azure,
      made(43),
      made(68),
      "Jdbc-9s3nha",
      bcrypt,
    ],
    stays: ["Server=db;Database=app;", "cluster0.abc.mongodb.net", "mq:5672"],
  },
  {
    name: "Brazilian personal data",
    text: `Cliente CPF 529.982.247-25, CNPJ 11.222.333/0001-81
Contato: (11) 98765-4321 | +55 11 91234-5678 | 11 99876-5432
tel: 3456-7890
cartão 4111 1111 1111 1111 validade 12/28 cvv: 123
email MARIA.SOUZA@Exemplo.COM.BR
pix aleatória 123e4567-e89b-12d3-a456-426614174000`,
    gone: [
      "529.982.247-25",
      "11.222.333/0001-81",
      "98765-4321",
      "91234-5678",
      "99876-5432",
      "4111 1111 1111 1111",
      "MARIA.SOUZA",
    ],
    stays: ["validade 12/28", "123e4567-e89b-12d3-a456-426614174000"],
  },
  {
    name: "ordinary logs must come out untouched",
    text: `2026-12-29T10:15:30.123Z INFO [main] c.e.App - Started in 3.42 seconds
2026-12-29 10:15:31 WARN pool size=20 idle=5 timeout=30000ms
GET /api/v2/orders?page=2&sort=created_at 200 12ms
commit 6602abf9e1d4c7b2a0f3e5d8c9b1a2f4e6d8c0b2 (HEAD -> master)
sha256:9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
    at com.exemplo.Service.method(Service.java:142)
    at Object.<anonymous> (/app/node_modules/express/lib/router.js:47:5)
docker image nginx:1.27.3-alpine id=3f8a2b1c9d0e
version=10.0.19045.3803 build=1.2.3.4-rc1
token expired; password reset required; secret not found
"token": null, "password": "", "secret": false
token_type=Bearer expires_in=3600 key=value sort_key=created_at
primary_key=12345678 max_tokens=4096 prompt_tokens=1523 password_policy=strict
tokenizer: cl100k_base  secretName: app-tls  passwordField: "#password"
const password = process.env.DB_PASSWORD
password: {{ .Values.password }}
api_key = os.getenv("API_KEY")
token = \${GITHUB_TOKEN}
order=12345678901 total=00000000000 ts=1767225600123
listening on 0.0.0.0:8080, peer 10.0.0.12, gw 192.168.1.1, lo 127.0.0.1
import pkg from "@scope/name@1.2.3"
user@host:~/projeto$ ls`,
    gone: [],
    stays: [],
  },
  {
    name: "CI and tool output",
    text: `remote: https://x-access-token:${gh}@github.com/a/b.git
Login with password "correct horse battery staple" failed
docker login -u bot -p ${made(24)} registry.exemplo.com
//registry.npmjs.org/:_authToken=${npm}
machine api.exemplo.com login bot password N3tRc-s3nha
export OPENAI_API_KEY="sk-proj-${made(48)}"
Set the header to X-Vault-Token: hvs.${made(24)}
ssh-rsa AAAAB3NzaC1yc2EAAAADAQAB deploy@ci`,
    gone: [
      gh,
      "correct horse battery staple",
      made(24),
      npm,
      "N3tRc-s3nha",
      made(48),
    ],
    stays: ["registry.exemplo.com", "failed", "github.com/a/b.git"],
  },
]

describe("whole texts", () => {
  it.each(CASES)("$name", ({ text, gone, stays }) => {
    const out = new Redaction(text, engine.scan(text, [])).output()
    const leaked = gone.filter((value) => out.includes(value))
    const harmed = stays.filter((piece) => !out.includes(piece))
    expect({ leaked, harmed }).toEqual({ leaked: [], harmed: [] })
    if (gone.length === 0) expect(out).toBe(text)
  })

  it("survives whatever is thrown at it", () => {
    const pieces = [
      "password=",
      "Bearer ",
      "://",
      "@",
      "eyJ",
      ".",
      "-----BEGIN PRIVATE KEY-----",
      "\u0000",
      "\uD83D\uDE00",
      "\uD800",
      "ção",
      '"',
      "\\",
      "\n",
      " ",
      "123.456.789-",
      "4111",
      "sk-",
      "=",
      ";",
      "[EMAIL_1]",
      "Cookie: ",
    ]
    let seed = 7
    const next = (n: number) => (seed = (seed * 48271) % 2147483647) % n
    for (let round = 0; round < 3000; round++) {
      const text = Array.from(
        { length: next(30) },
        () => pieces[next(pieces.length)]
      ).join("")
      let end = 0
      for (const found of engine.scan(text, [])) {
        expect(found.start).toBeGreaterThanOrEqual(end)
        expect(found.end).toBeGreaterThan(found.start)
        expect(found.end).toBeLessThanOrEqual(text.length)
        end = found.end
      }
    }
  })

  it("changes nothing the second time", () => {
    for (const { text } of CASES) {
      const once = new Redaction(text, engine.scan(text, [])).output()
      expect(new Redaction(once, engine.scan(once, [])).output()).toBe(once)
    }
  })
})
