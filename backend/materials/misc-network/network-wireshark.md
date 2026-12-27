# TCP/IP и Wireshark

> Тема `network` · модуль `network-wireshark` · уровень beginner · одно занятие

В network-задачах дают pcap — файл с записанным трафиком. Флаг может лежать в HTTP-запросе, скачанном файле, DNS-имени или FTP-команде. Модуль учит читать пакеты и быстро отвечать на вопрос «что здесь произошло».

**Цель:** открывать pcap в Wireshark, фильтровать нужный трафик, собирать TCP-поток, вытаскивать файл и находить учетные данные в открытых протоколах.

## Чему научишься

- Объяснять путь пакета: Ethernet → IP → TCP/UDP → прикладной протокол.
- Читать TCP-handshake и понимать, где начинается и заканчивается соединение.
- Пользоваться фильтрами захвата и отображения, не путая их.
- Собирать поток через Follow Stream и вытаскивать файлы через Export Objects.
- Делать то же самое из консоли через `tshark`.
- Понимать, что видно в pcap, а что скрыто шифрованием.

## Теория

### Пакет, кадр и инкапсуляция

Когда браузер открывает сайт, данные проходят через несколько слоев. Каждый слой добавляет свой заголовок:

```
Ethernet  |  IP  |  TCP  |  HTTP
```

- **Ethernet** — кадр в локальной сети: MAC-адреса источника и назначения, тип payload.
- **IP** — адреса отправителя и получателя, TTL, протокол (TCP, UDP, ICMP).
- **TCP/UDP** — порты, номера последовательности, флаги.
- **HTTP/DNS/FTP** — то, что видит пользователь.

В Wireshark один клик по пакету раскрывает все слои в средней панели. Это и есть инкапсуляция вживую.

### IP и порты

IP-адрес отвечает на вопрос «куда», порт — «в какую программу». Пара адрес + порт называется сокетом.

```
10.10.10.5:52344  ->  10.10.10.80:80
клиент, случайный порт     сервер, порт сервиса
```

Порты до 1023 — системные, 1024–49151 — зарегистрированные, выше — динамические. Клиент обычно берет случайный высокий порт, сервер слушает фиксированный.

Основные порты, которые надо узнавать:

| Порт | Протокол |
| ---: | --- |
| 21 | FTP |
| 22 | SSH |
| 23 | Telnet |
| 25 | SMTP |
| 53 | DNS |
| 80 | HTTP |
| 110 | POP3 |
| 143 | IMAP |
| 443 | HTTPS |
| 445 | SMB |
| 3306 | MySQL |
| 3389 | RDP |
| 5432 | PostgreSQL |
| 6379 | Redis |
| 8080 | HTTP-alt |

Порт в задаче может быть любым. `8080`, `8000`, `5000` — такие же HTTP, как 80, только Wireshark не всегда угадывает протокол автоматически.

### TCP: соединение и поток

TCP гарантирует доставку и порядок. Перед обменом данными стороны договариваются:

```
клиент  ->  SYN
сервер  ->  SYN, ACK
клиент  ->  ACK
```

Дальше идут данные с номерами последовательности (`seq`) и подтверждениями (`ack`). Завершение — `FIN, ACK` с обеих сторон или резкий `RST`.

В Wireshark номера последовательности по умолчанию относительные: первый байт потока — 0, дальше 1, 2, 3. Так удобнее читать.

Все пакеты одного соединения Wireshark объединяет в **поток** (`tcp.stream`). Потоков в файле может быть много, и они нумеруются с нуля.

Флаги, которые стоит узнавать:

- `SYN` — начало соединения;
- `ACK` — подтверждение;
- `PSH` — есть данные;
- `FIN` — корректное закрытие;
- `RST` — сброс, часто «сервер отказал».

### UDP

UDP не устанавливает соединение и не гарантирует доставку. Заголовок короче, задержка меньше. На UDP работают DNS, DHCP, SNMP, TFTP, QUIC (и HTTP/3).

В pcap UDP-пакет выглядит как один запрос и один ответ, без handshake. Для DNS это нормально: запрос ушел, ответ пришел, соединения нет.

### Что видно в pcap, а что нет

В pcap сохраняются все байты пакетов, которые прошли через интерфейс. Но:

- **HTTP, FTP, Telnet, SMTP, DNS** — видны целиком, включая пароли и файлы.
- **HTTPS/TLS** — видны только метаданные: IP, порты, время, размеры, SNI (имя сайта), сертификат. Тело зашифровано.
- **SSH** — виден баннер версии и факт соединения, содержимое зашифровано.
- **Wi-Fi с WPA2** — если захват не содержит handshake и ключ, полезная нагрузка недоступна.

Поэтому первый вопрос к задаче: «трафик открытый или зашифрованный?». Если TLS, ищи ключ, `SSLKEYLOGFILE` или другую зацепку; если HTTP — читай напрямую.

### Wireshark: три панели

```
┌─────────────────────────────────────────────┐
│ Фильтр: tcp.port == 80                      │
├─────────────────────────────────────────────┤
│ №  Время  Источник  Получатель  Протокол    │  список пакетов
├─────────────────────────────────────────────┤
│ Ethernet II                                 │
│   IPv4                                      │  дерево разбора
│     TCP                                     │
│       HTTP                                  │
├─────────────────────────────────────────────┤
│ 0000  47 45 54 20 2f 20 48 54 54 50 ...     │  байты
└─────────────────────────────────────────────┘
```

Полезные места в меню:

- **Statistics → Protocol Hierarchy** — какие протоколы есть в файле и сколько процентов.
- **Statistics → Conversations** — кто с кем общался, сколько байт передал.
- **Statistics → Endpoints** — список адресов.
- **Statistics → HTTP → Requests** — все HTTP-запросы списком.
- **File → Export Objects** — вытащить переданные файлы.
- **File → Export Packet Bytes** — сохранить сырые байты выбранного пакета.
- **Analyze → Follow** — собрать поток.
- **View → Name Resolution** — отключить, чтобы Wireshark не ходил в DNS и не тормозил.

### Фильтры захвата и отображения

Это разные вещи, и их постоянно путают.

**Capture filter** задается до захвата, использует синтаксис BPF и отбрасывает пакеты навсегда:

```
host 10.10.10.5
net 192.168.1.0/24
port 80
tcp port 80
udp port 53
not port 22
src host 10.10.10.5 and dst port 80
```

**Display filter** применяется к уже записанному файлу и только скрывает пакеты:

```
ip.addr == 10.10.10.5
ip.src == 10.10.10.5 && ip.dst == 10.10.10.80
tcp.port == 80
udp.port == 53
tcp.stream eq 0
```

В поле фильтра Wireshark работает display-синтаксис. Если вставить туда `port 80`, будет ошибка: нужен `tcp.port == 80`.

Частые display-фильтры:

| Что нужно | Фильтр |
| --- | --- |
| Весь трафик с хостом | `ip.addr == 10.10.10.5` |
| Только от хоста | `ip.src == 10.10.10.5` |
| HTTP | `http` |
| HTTP-запросы | `http.request` |
| POST-запросы | `http.request.method == "POST"` |
| Конкретный Host | `http.host contains "lab"` |
| Ответ 200 | `http.response.code == 200` |
| Заголовок Authorization | `http.authorization` |
| DNS | `dns` |
| Только DNS-запросы | `dns.flags.response == 0` |
| DNS-имя содержит строку | `dns.qry.name contains "flag"` |
| Конкретный TCP-поток | `tcp.stream eq 3` |
| Байты кадра содержат строку | `frame contains "flag"` |
| Байты TCP содержат строку | `tcp contains "password"` |
| TLS SNI | `tls.handshake.extensions_server_name` |
| FTP | `ftp || ftp-data` |
| ICMP | `icmp` |
| Все, кроме ARP и ICMP | `!(arp || icmp)` |
| Ретрансмиссии | `tcp.analysis.retransmission` |

`frame contains "flag"` ищет по байтам всего кадра и чувствителен к регистру. Если не находит, попробуй `frame matches "(?i)flag"` — это регулярка без учета регистра.

### Follow Stream

Самый частый прием. Правый клик по пакету → **Follow → TCP Stream** (или UDP/HTTP Stream). Wireshark:

1. ставит фильтр `tcp.stream eq N`;
2. открывает окно с содержимым потока;
3. показывает трафик клиента и сервера разными цветами.

В окне можно переключить **Show data as**: ASCII, Hex, Raw, C Arrays. Для текста удобен ASCII, для бинарника — Raw.

Если поток содержит файл, сохраняй через **Show data as Raw → Save as**. Но проще сначала попробовать Export Objects.

Направление важно: Follow Stream показывает оба направления. Если нужен только ответ сервера, смотри цвет и заголовки.

### Export Objects

**File → Export Objects → HTTP** показывает все объекты, которые Wireshark смог собрать из HTTP-ответов: HTML, картинки, архивы, бинарники.

В списке видны имя файла, Content-Type и размер. Выбираешь нужный → **Save**. Если файл передан кусками или сжат, Wireshark пытается собрать его целиком; но не всегда: проверяй размер и `file` после сохранения.

Аналогично работают SMB, TFTP, FTP-DATA. Для HTTP это самый быстрый способ достать скачанный файл.

### tshark

`tshark` — Wireshark без графики. Удобен, когда pcap большой или нужно обработать результаты скриптом.

```bash
tshark -r capture.pcap
tshark -r capture.pcap -Y 'http.request'
tshark -r capture.pcap -Y 'http.request' -T fields -e frame.number -e ip.src -e http.host -e http.request.uri
```

`-r` — читать файл, `-Y` — display-фильтр, `-T fields -e ...` — вывести только нужные поля.

Полезные команды:

```bash
# краткая сводка по протоколам
tshark -r capture.pcap -q -z io,phs

# все HTTP-хосты и URI
tshark -r capture.pcap -Y 'http.request' -T fields -e http.host -e http.request.uri

# тела POST-запросов (hex; как декодировать — ниже)
tshark -r capture.pcap -Y 'http.request.method == "POST"' -T fields -e http.file_data

# заголовки Authorization
tshark -r capture.pcap -Y 'http.authorization' -T fields -e http.authorization

# DNS-запросы
tshark -r capture.pcap -Y 'dns.flags.response == 0' -T fields -e dns.qry.name

# собрать TCP-поток номер 0 в ASCII
tshark -r capture.pcap -q -z follow,tcp,ascii,0

# вытащить HTTP-объекты в папку out
mkdir -p out
tshark -r capture.pcap --export-objects http,out

# информация о файле
capinfos capture.pcap
```

Если поле бинарное, `tshark` может выдать hex-строку, иногда с двоеточиями. Убери разделители и декодируй:

```bash
tshark -r capture.pcap -Y 'http.request.method == "POST"' -T fields -e http.file_data | tr -d ':' | xxd -r -p
```

### HTTP: где искать пароли и файлы

HTTP — открытый текст. Смотри:

- **Request line**: `POST /login HTTP/1.1`.
- **Host**: к какому сайту обращение.
- **Authorization**: `Basic dXNlcjpwYXNz` — base64 от `user:pass`.
- **Cookie**: сессии и токены.
- **Body**: `username=admin&password=secret`, JSON, multipart.
- **Response**: `Content-Type`, `Content-Length`, `Content-Disposition`, тело файла.

Base64 из Basic Auth:

```bash
echo 'dXNlcjpwYXNzd29yZA==' | base64 -d
# user:password
```

Форма:

```
username=admin&password=s3cr3t&submit=Login
```

Значения URL-encoded: `%7B` — `{`, `%7D` — `}`, `%20` — пробел. Декодировать можно через Python:

```bash
python3 -c "from urllib.parse import unquote; print(unquote('flag%7Btest%7D'))"
```

### TLS: что можно и что нельзя

В TLS-трафике без ключей видны:

- IP и порт;
- время и размеры;
- **SNI** из ClientHello — имя сайта (если не используется ECH);
- в TLS 1.2 — сертификат сервера: домен, издатель, срок; в TLS 1.3 сертификат уже зашифрован.

Не видны: URL, заголовки, тело, пароли.

Если в задаче есть файл с ключами (`SSLKEYLOGFILE`, `keys.log`, `premaster.txt`), его можно подключить:

**Edit → Preferences → Protocols → TLS → (Pre)-Master-Secret log filename**.

После этого Wireshark расшифрует поток и покажет HTTP/2 или HTTP/1.1 внутри. Без keylog-файла делать нечего — это не «сломать TLS», а «использовать выданный ключ».

### DNS в pcap

DNS-запросы и ответы видны целиком. Смотри:

- `dns.qry.name` — какое имя спрашивали;
- `dns.a` — какой IP вернули;
- `dns.txt` — текстовые записи;
- `dns.flags.response` — 0 запрос, 1 ответ.

```bash
tshark -r capture.pcap -Y 'dns' -T fields -e frame.number -e dns.qry.name -e dns.a
```

DNS-имена часто используют для скрытой передачи данных: куски флага кодируют в поддомены и шлют на свой сервер. В pcap это выглядит как много запросов вида:

```
ZmxhZ3tsMW5f.exfil.lab
ZDNzX2Fl.exfil.lab
```

Или в base32, потому что DNS регистронезависим:

```
MZWGCZ33.exfil.lab
MRXHGX3F.exfil.lab
PBTGS3D5.exfil.lab
```

Как собрать:

1. Отфильтровать только запросы: `dns.flags.response == 0`.
2. Отсортировать по времени.
3. Отрезать общий суффикс (`exfil.lab`).
4. Склеить метки.
5. Декодировать base32, base64url или hex.

```bash
tshark -r capture.pcap -Y 'dns.flags.response == 0 && dns.qry.name contains "exfil.lab"' -T fields -e frame.time_epoch -e dns.qry.name
```

```python
import base64

labels = [
    'MZWGCZ33',
    'MRXHGX3F',
    'PBTGS3D5',
]
data = ''.join(labels)
data += '=' * (-len(data) % 8)
print(base64.b32decode(data).decode())   # flag{dns_exfil}
```

Если в имени есть номер чанка (`01.`, `02.`), сортируй по нему, а не по алфавиту. Если данные идут в ответах, смотри `dns.txt`.

### Другие протоколы

**FTP.** Управляющий канал на 21 порту содержит команды `USER`, `PASS`, `RETR`. Данные идут отдельным соединением (`ftp-data`). Пароль виден открытым текстом, файл можно достать через Export Objects → FTP-DATA.

```bash
tshark -r capture.pcap -Y 'ftp.request.command == "RETR"' -T fields -e ftp.request.arg
```

**SMTP.** Письма и вложения в base64. Ищи `smtp`, а тело письма и вложения смотри в Follow Stream.

**Telnet.** Полностью открытый текст, включая логин и пароль.

**ICMP.** В payload echo-запросов может быть спрятана строка. Смотри `icmp` и байты пакета.

**SMB.** Export Objects → SMB, если файл передавался по шаре.

### Когда пакетов тысяча

Большой pcap не листают. Сначала сужают по протоколу, потом читают только нужное — в Wireshark это четыре шага.

1. **Statistics → Capture File Properties** и **Statistics → Protocol Hierarchy** — что вообще в файле.
2. В поле фильтра `http` и Enter — останутся только HTTP-пакеты.
3. **Statistics → HTTP → Requests** — таблица запросов: метод, хост, URI. Если запросов пять, видно все сразу.
4. Клик по запросу → **Follow → HTTP Stream** → **Copy → as Printable Text**. Заголовки и тело читаются как текст, без hex.

Если протокол не определился (нестандартный порт), правый клик по пакету → **Decode As → HTTP**, потом те же шаги.

Куски флага могут лежать в разных местах:

- в URI (`/note/1`, `/note/2`, ...);
- в заголовках (`User-Agent`, `Cookie`, `X-Part`);
- в теле запроса или ответа;
- в имени скачанного файла.

Порядок сборки — по колонке **No.** (номер кадра), если в кусках нет метки `partN`. Если метка есть, сортируй по ней. Пять коротких кусков складываются вручную, скрипт не нужен.

Если непонятно, в каком пакете кусок: **Edit → Find Packet** (Ctrl+F), искать строку `part` в **Packet bytes**.

Консольная альтернатива, если так быстрее:

```bash
tshark -r big.pcap -Y http -T fields -e frame.number -e http.host -e http.request.uri
```

Но тела ответов `tshark` отдает hex-строкой, а Follow Stream показывает их текстом. Для сборки из пяти кусков GUI короче.

### Как выглядит задача

Типовые pcap-таски:

1. В HTTP-логине найти пароль, а в ответе — флаг.
2. Найти скачанный файл, открыть его и достать флаг.
3. Собрать флаг из DNS-запросов, закодированного в поддоменах.
4. Найти FTP-пароль и скачанный архив.
5. Расшифровать TLS с выданным keylog-файлом.
6. Найти данные в ICMP-payload.
7. Собрать флаг из кусков, разбросанных по нескольким HTTP-пакетам среди тысяч других записей.

Порядок действий:

1. `capinfos` или Statistics → Protocol Hierarchy: что вообще есть в файле.
2. `http`, `dns`, `ftp` — самые частые источники флага.
3. Если пакетов много — фильтр `http` и **Statistics → HTTP → Requests**, а не прокрутка.
4. Если есть HTTP — Export Objects и Follow Stream.
5. Если DNS — посмотреть имена, нет ли длинных случайных поддоменов.
6. Если TLS — искать ключи; без них смотреть SNI и метаданные.
7. Если ничего не видно — `frame contains "flag"` и `strings` по pcap (иногда флаг лежит в нестандартном протоколе).

## Команды и примеры

Найти пароль в HTTP Basic Auth:

```bash
$ tshark -r login.pcap -Y 'http.authorization' -T fields -e http.authorization
Basic YWRtaW46czNjcjN0

$ echo 'YWRtaW46czNjcjN0' | base64 -d
admin:s3cr3t
```

Достать файл:

```bash
$ mkdir -p out
$ tshark -r download.pcap --export-objects http,out
$ file out/*
out/flag.zip: Zip archive data
```

Собрать поток:

```bash
$ tshark -r chat.pcap -q -z follow,tcp,ascii,0
```

DNS-запросы:

```bash
$ tshark -r exfil.pcap -Y 'dns.flags.response == 0' -T fields -e dns.qry.name
MZWGCZ33.exfil.lab
MRXHGX3F.exfil.lab
...
```

Конвертировать pcapng в pcap, если инструмент не понимает формат:

```bash
editcap -F pcap capture.pcapng capture.pcap
```

## Частые ошибки

- **Capture-синтаксис в поле display** — `port 80` не работает, нужно `tcp.port == 80`.
- **`host` вместо `ip.addr`** — в display-фильтре `host` не существует.
- **`http` не видит трафик на нестандартном порту** — Wireshark часто угадывает, но не всегда. Правый клик → Decode As → HTTP.
- **Ждать содержимое TLS** — без ключа там только метаданные. Это не ошибка, это шифрование.
- **Follow Stream показывает оба направления** — легко принять ответ сервера за запрос клиента.
- **Export Objects не находит файл** — объект мог быть сжат gzip, передан chunked или не по HTTP. Проверь Follow Stream и `file` после сохранения.
- **Сохранить бинарный поток как ASCII** — файл побился. Для бинарника выбирай Raw.
- **`frame contains "flag"` не находит** — фильтр чувствителен к регистру и ищет точные байты. Пробуй `matches "(?i)flag"`.
- **Кавычки в PowerShell** — `tshark -Y 'http.request.method == "POST"'` может сломаться. В PowerShell используй двойные кавычки с экранированием или запускай из bash/WSL.
- **Name resolution тормозит** — Wireshark ходит в DNS за именами. Отключи View → Name Resolution.
- **Плохие контрольные суммы** — на локальном захвате это нормально из-за checksum offload, не признак ошибки.
- **pcapng не открывается старым инструментом** — конвертируй через `editcap`.
- **Ретрансмиссии и дубликаты** — при сборке файла из потока они могут создать лишние байты. Смотри на `tcp.analysis.retransmission`.
- **DNS-ответы в выборке** — фильтруй `dns.flags.response == 0`, иначе имена задвоятся.
- **Сортировать куски по времени, а не по `frame.number`** — при слиянии захватов время может идти не по порядку. Сортируй по номеру кадра, если в кусках нет явной метки.
- **`http.file_data` в hex** — если смотришь через `tshark`, поле может выйти hex-строкой. В GUI переключи **Show data as → ASCII**.

## Чек-лист

- [ ] Объясняю инкапсуляцию Ethernet → IP → TCP → HTTP.
- [ ] Читаю TCP-handshake и нахожу начало потока.
- [ ] Различаю capture- и display-фильтры.
- [ ] Строю фильтр по IP, порту, протоколу и TCP-потоку.
- [ ] Собираю поток через Follow Stream и сохраняю бинарник в Raw.
- [ ] Достаю файл через Export Objects.
- [ ] Нахожу Basic Auth и form-пароль в HTTP.
- [ ] Понимаю, что TLS без ключа не читается.
- [ ] Собираю DNS-имена через `tshark` и вижу признаки exfiltration.
- [ ] Делаю базовые операции в `tshark`, а не только мышкой.
- [ ] Из тысячи пакетов оставляю только HTTP и собираю куски по `frame.number`.

## Куда дальше

- picoCTF: раздел Forensics, задачи с pcap.
- Wireshark Sample Captures — готовые файлы для тренировки.
- `tshark -h` и `man tshark` — быстрее, чем угадывать флаги.
