import type { Metadata } from "next";
import { TOOLS, CATEGORIES } from "./tools";
import type { ToolConfig } from "./tools";

export const SITE_URL = "https://braincoder.sardar.dev";

export const SITE_NAME = "BrainCoder";
export const SITE_DESCRIPTION =
  "Free online developer tools — compress PDFs & images, encode, convert, format, hash and generate. All in your browser, no uploads, no sign-up.";

const GENERIC_KEYWORDS = [
  "free online tools",
  "developer tools",
  "browser based tools",
  "no sign up tools",
];

const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Compress: ["compress files online", "reduce file size", "file compressor free"],
  Convert: ["file converter online", "convert files in browser", "format converter"],
  "Encode & Decode": ["encoder online", "decoder online", "encode decode tool"],
  Developer: ["dev utilities", "code formatter online", "developer toolbox"],
  "Text Tools": ["text tools online", "text manipulation", "text utilities"],
  Generate: ["generator online", "random generator", "instant generator"],
  "Media & Design": ["media tools online", "design generator", "image tools online"],
};

const TOOL_KEYWORDS: Record<string, string[]> = {
  "pdf-redact": ["redact pdf", "redact pdf online free", "black out text in pdf", "remove sensitive information from pdf", "pdf redaction tool", "hide text in pdf", "redact pdf without uploading"],
  "pdf-flatten": ["flatten pdf", "flatten pdf online", "flatten pdf online free", "rasterize pdf", "convert pdf pages to images", "flatten pdf form", "make pdf text non selectable", "flatten pdf without uploading"],
  "pdf-overlay": ["overlay pdf", "overlay pdf online", "stamp pdf onto another pdf", "stamp pdf", "add letterhead to pdf", "overlay one pdf on another", "watermark pdf with another pdf", "overlay pdf without uploading", "stamp pdf page range"],
  "pdf-remove-annotations": ["remove annotations from pdf", "remove annotations from pdf online free", "remove highlights from pdf", "delete pdf comments", "remove pdf form fields", "remove pdf hyperlinks", "strip annotations from pdf", "remove pdf notes", "remove annotations without uploading"],
  "pdf-scale-pages": ["scale pdf", "scale pdf pages", "resize pdf pages", "resize pdf page size", "change pdf page size", "scale pdf online free", "shrink pdf pages", "enlarge pdf pages", "make pdf page smaller", "scale pdf without uploading"],
  "pdf-compressor": ["compress pdf online", "reduce pdf file size", "shrink pdf", "pdf compressor free", "make pdf smaller"],
  "image-compressor": ["compress image online", "reduce image file size", "compress jpg", "compress png", "compress webp online", "make image smaller", "compress avif online", "image compressor free"],
  "image-resizer": ["resize image online", "image resizer free", "resize jpg png webp", "reduce image dimensions", "resize photo online", "resize image to 1920x1080", "image resizer aspect ratio lock", "resize image without uploading"],
  "json-formatter": ["json formatter online", "json beautifier", "json validator", "prettify json", "pretty print json", "format json", "json pretty print", "validate json online", "json minify"],
  "url-encoder": ["url encoder online", "url decoder", "encode url component online", "url percent encoder", "decode url component online", "encode url online"],
  base64: ["base64 encode decode online", "text to base64", "base64 to text", "base64url", "utf-8 base64 encoder", "base64 string to plain text"],
  notepad: ["online notepad", "notepad online", "auto save notes", "notes auto save in browser", "private notes online no sign up", "take quick notes online"],
  "password-generator": ["strong password generator online", "free password generator no sign up", "offline password generator", "password generator with symbols", "password generator for wifi", "password generator 16 characters", "strong random password online"],
  "diff-checker": ["diff checker online", "compare text", "text diff", "file comparison online", "find difference between two texts"],
  "regex-tester": ["regex tester online", "test regex", "regular expression tester", "regex matcher", "regex debugger", "regex builder", "javascript regex tester", "regex capture group tester"],
  "timestamp-converter": ["unix timestamp converter", "epoch converter", "timestamp to date", "epoch to datetime", "unix timestamp to datetime", "date to epoch converter", "current unix timestamp", "ms to seconds converter"],
  "hash-generator": ["hash generator online", "sha256 generator", "sha1 generator", "sha384 generator", "sha512 generator", "hash text to sha256", "hash text"],
  "markdown-preview": ["markdown preview", "markdown to html preview", "online markdown editor", "render markdown in browser", "markdown preview no sign up"],
  "html-minifier": ["html minifier online", "minify html", "compress html code", "remove whitespace html", "minify html in browser", "html pretty print online"],
  "case-converter": ["case converter online", "text case converter", "uppercase to lowercase", "title case", "snake case camel case"],
  "uuid-generator": ["uuid generator online", "random uuid v4", "generate uuid", "guid generator", "uuid without dashes", "uppercase uuid", "uuid from 1 to 100"],
  "word-counter": ["word counter online", "count words", "character counter", "sentence counter", "word count tool", "how many words in text", "count characters online"],
  "lorem-ipsum": ["lorem ipsum generator", "dummy text generator", "placeholder text", "lorem text", "generate lorem ipsum", "lorem ipsum paragraphs", "dummy copy generator"],
  "color-converter": ["color converter online", "hex to rgb", "rgb to hex", "hex to hsl", "hsl to rgb", "color code converter", "rgba to hex", "hex to rgba"],
  "css-cursor": ["css cursor generator", "cursor css", "css cursor preview", "cursor property tester", "custom css cursor image"],
  "gzip-tool": ["gzip online", "compress text gzip", "decompress gzip", "deflate online", "gzip string"],
  "image-to-pdf": ["image to pdf online", "jpg to pdf", "png to pdf", "convert image to pdf free"],
  "pdf-to-image": ["pdf to image online", "pdf to png", "pdf to jpg", "pdf pages to image"],
  "word-to-pdf": ["word to pdf", "convert word to pdf", "docx to pdf", "docx to pdf converter"],
  "pdf-to-text": ["pdf to text", "extract text from pdf", "pdf to txt", "convert pdf to text online"],
  "pdf-to-ppt": ["pdf to ppt", "pdf to powerpoint", "convert pdf to powerpoint online", "pdf to pptx converter", "pdf pages to slides"],
  "pdf-rotate": ["rotate pdf", "pdf rotator", "rotate pdf pages online", "rotate pdf 90 degrees", "rotate pdf free", "rotate pdf counter clockwise", "pdf page orientation"],
  "pdf-crop": ["crop pdf online", "crop pdf", "trim pdf margins", "trim pdf online free", "remove white space from pdf", "cut pdf pages", "crop pdf pages free", "remove white margins from pdf"],
  "pdf-protect": ["password protect pdf", "lock pdf with password", "add password to pdf", "protect pdf online", "encrypt pdf with password", "restrict pdf printing", "pdf permission restrictions"],
  "pdf-unlock": ["unlock pdf", "unlock pdf online free", "remove password from pdf", "remove pdf password", "pdf password remover", "decrypt pdf online"],
  "pdf-metadata": ["pdf metadata viewer", "view pdf metadata", "pdf metadata", "inspect pdf metadata", "pdf properties", "pdf creator checker", "when was a pdf created"],
  "pdf-to-excel": ["pdf to excel", "convert pdf to excel", "pdf to xlsx", "pdf to csv", "extract table from pdf", "pdf spreadsheet converter", "convert pdf table to excel"],
  "pdf-to-markdown": ["pdf to markdown", "convert pdf to markdown", "pdf to md", "pdf to html text", "extract text as markdown from pdf", "markdown from pdf"],
  "pdf-ocr": ["ocr pdf", "ocr pdf online", "scan pdf to text", "extract text from scanned pdf", "pdf to text converter", "recognize text in pdf", "tesseract pdf ocr"],
  "pdf-compare": ["compare pdf online", "pdf diff tool", "compare two pdf files", "what changed between pdfs", "text difference in pdf documents", "pdf comparison free"],
  "pdf-auto-redact": ["auto redact pdf", "automatically redact a pdf", "redact pdf online free", "black out words in pdf", "hide sensitive text in pdf", "redact names in pdf", "pdf redaction tool"],
  "pdf-page-numbers": ["add page numbers to pdf", "pdf page numbers", "number pages in pdf", "add page numbers to pdf online", "insert page numbers into pdf", "start page numbers on page 2", "pdf page number tool"],
  "pdf-remove-blank-pages": ["remove blank pages from pdf", "delete blank pages pdf", "remove empty pages from pdf", "delete empty pdf pages", "clean blank pages pdf online", "remove white pages from pdf"],
  "pdf-remove-pages": ["delete pages from pdf", "remove pages from pdf", "delete pdf pages online", "remove page from pdf free", "trim pages from pdf"],
  "pdf-watermark": ["pdf watermark", "add watermark to pdf", "watermark pdf online", "pdf watermark text", "stamp text on pdf", "confidential watermark pdf"],
  "text-to-pdf": ["text to pdf", "text to pdf converter", "convert txt to pdf", "plain text to pdf", "text file to pdf"],
  "md-to-html": ["markdown to html", "convert md to html online", "md to html converter", "markdown converter online", "convert markdown online", "markdown to html with preview", "sanitized markdown to html", "markdown to html download"],
  "html-to-pdf": ["html to pdf", "convert html to pdf online", "html to pdf converter", "html markup to pdf", "paginate html as pdf"],
  "html-to-image": [
    "html to image",
    "html to png",
    "html to image converter online",
    "convert html to png online",
    "html to jpg converter",
    "html to webp converter",
    "capture div as image",
    "html element to png",
    "html snippet to image",
    "html to 2x png",
    "html mockup to image",
    "convert html to image without uploading",
  ],
  "image-ocr": [
    "ocr online",
    "image to text",
    "extract text from image",
    "ocr jpg png",
    "photo to text",
    "ocr image online free",
    "image to text converter free",
    "ocr png jpg webp bmp",
    "extract text from a photo",
    "screenshot to text online",
    "ocr scanned document online",
    "ocr receipt image",
    "ocr invoice image to text",
    "ocr without uploading",
    "private ocr browser",
    "offline ocr tool",
    "ocr webp image",
    "ocr bmp image",
    "ocr gif image",
    "ocr handwriting image",
    "ocr multiple languages online",
    "ocr japanese image online",
    "ocr chinese simplified image",
    "ocr korean image online",
    "ocr arabic image online",
    "ocr hindi image online",
    "ocr russian image online",
    "scan to text converter",
    "copy text from image online",
    "image to txt download",
    "tesseract ocr in browser",
  ],
  "image-editor": [
    "image editor online",
    "edit image in browser",
    "crop image online",
    "rotate image online",
    "resize image online",
    "flip image horizontally",
    "image brightness contrast tool",
    "grayscale sepia filter online",
    "annotate image online",
    "add text to image online",
    "draw arrow on image",
    "image jpeg webp png converter",
    "compress after editing image",
    "photo editor no upload",
    "private image editor browser",
    "offline image editor",
    "crop png online free",
    "image editor 16 mp",
    "undo image edits",
    "edit image without installing anything",
  ],
  "jwt-decoder": ["jwt decoder online", "decode jwt token", "inspect jwt claims", "jwt header payload", "parse jwt", "jwt expiration checker", "decode jwt payload without uploading", "jwt exp decode", "base64url jwt decoder", "read jwt claims safely"],
  "qr-code-generator": ["qr code generator online", "create qr code free", "free qr code generator no sign up", "qr code generator for url", "qr code with custom colors", "qr code svg download"],
  "csv-json": ["csv to json", "csv to json converter", "convert csv to json online", "csv json converter free", "csv parser online", "tsv to json", "semicolon csv to json", "csv to json with quoted commas", "convert csv with newlines in cells", "csv to json without uploading", "csv to array of objects"],
  "json-to-typescript": ["json to typescript", "json to ts interface", "typescript interface generator", "json to type", "json to typescript types", "generate typescript interface from json", "json to ts union types", "json object to typescript type", "json to typescript optional fields", "json to typescript without uploading"],
  "sql-formatter": ["sql formatter online", "format sql", "beautify sql query", "sql pretty print", "sql formatter free", "format sql online", "mysql query formatter", "postgresql sql beautifier", "sql indenter", "sql keyword uppercase", "sql code formatter", "format tsql", "pretty print sql query", "sql formatter without uploading", "fix sql indentation"],
  "xml-formatter": ["xml formatter online", "format xml", "beautify xml", "xml pretty print", "indent xml", "xml minifier", "check xml well formed", "xml validator online", "xml syntax check", "xml error line column", "pretty print xml online", "xml formatter without uploading", "format soap envelope", "xml minify online"],
  "cron-parser": ["cron expression parser online", "cron schedule generator", "next cron run", "cron expression explained"],
  "number-base": ["number base converter online", "hex to decimal", "binary to decimal", "octal to hex", "base converter"],
  "chmod-calculator": ["chmod calculator", "linux permissions calculator", "chmod 755 meaning", "file permissions converter"],
  "px-rem": ["px to rem", "rem to px", "px to rem converter", "rem to px converter", "convert pixels to rem", "css unit converter", "root font size converter", "px rem calculator"],
  "http-status": ["http status codes", "http status codes list", "http status lookup", "list of http codes", "http status code reference", "http 404 meaning", "http 500 meaning", "http 429 meaning"],
  "html-entities": ["html entity encode decode", "escape html online", "html special characters", "unicode escape"],
  "text-lines": ["sort lines online", "remove duplicate lines", "line sorter", "join lines", "format line list"],
  "text-size-calculator": ["text size calculator", "string size calculator", "json size calculator", "calculate bytes in text", "utf8 byte count", "character count tool", "minify json online", "text file size"],
  "url-parser": ["url parser online", "parse url parts", "url query parser", "extract url components"],
  "image-base64": ["image to base64", "base64 to image", "data uri encoder", "encode image base64 online"],
  "binary-text": ["text to binary", "binary to text", "ascii to binary", "binary translator"],
  rot13: ["rot13 decoder", "rot13 encoder", "rot13 cipher", "caesar cipher", "decrypt rot13"],
  "morse-code": ["morse code translator", "text to morse", "morse to text", "morse code encoder"],
  "utf8-converter": ["utf8 encoder", "utf8 decoder", "unicode to utf8", "utf 8 converter", "escape utf8"],
  base32: ["base32 encoder", "base32 decoder", "base32 encode online", "base32 to text"],
  "checksum-calculator": ["checksum calculator online", "crc32 calculator", "md5 sha256 checksum", "sha3 checksum", "file checksum"],
  "aes-encryption": ["aes encrypt online", "aes decrypt", "aes 256 encryption", "aes gcm encryption", "online encryption tool", "aes encryption without uploading"],
  "box-shadow-generator": ["box shadow generator", "css box shadow", "box shadow css generator", "shadow generator"],
  "border-radius-generator": ["border radius generator", "border radius css", "rounded corners generator", "border radius preview"],
  "cubic-bezier-editor": ["cubic bezier generator", "bezier curve editor", "css easing function", "cubic-bezier tool"],
  "gradient-generator": ["css gradient generator", "gradient maker online", "linear gradient css", "radial gradient generator"],
  "css-unit-converter": ["css unit converter", "px to em", "px to vw vh", "rem em px converter", "css units convert"],
  "json-xml": ["json to xml", "xml to json", "convert json to xml online", "xml to json converter"],
  "json-yaml": ["json to yaml", "yaml to json", "convert json yaml online", "yaml formatter"],
  "toml-json": ["toml to json", "json to toml", "toml parser", "convert toml online"],
  "html-markdown": ["html to markdown", "markdown to html", "html markdown converter", "convert html to md"],
  "json-viewer": ["json viewer online", "json tree viewer", "view json file", "json visualizer"],
  "slug-generator": ["slug generator online", "url slug generator", "seo slug", "create text slug"],
  "unicode-styles": ["unicode text converter", "fancy text generator", "zalgo text", "unicode style text"],
  "upside-down-text": ["upside down text generator", "flip text upside down", "backwards text", "upside down letters"],
  "text-repeater": ["repeat text online", "text repeater", "duplicate text generator", "repeat string"],
  "text-cleaner": ["clean text online", "remove extra spaces", "text cleaner", "normalize whitespace"],
  "random-number-generator": ["random number generator online", "random number between", "pick random numbers"],
  "random-name-picker": ["random name picker", "pick random name", "wheel decide name", "draw names online"],
  "coin-dice-roller": ["coin flip online", "dice roller", "dice roll simulator", "flip a coin"],
  "bitwise-calculator": ["bitwise calculator online", "and or xor calculator", "bitwise operations", "binary calculator"],
  "roman-numerals": ["roman numerals converter", "number to roman numerals", "roman to number", "roman numeral calculator"],
  "ipv4-converter": ["ipv4 converter", "ip to binary", "ip to hex", "ip address converter"],
  "cidr-calculator": ["cidr calculator", "ip subnet calculator", "subnet mask calculator", "ip range calculator", "subnetting"],
  "image-format-converter": ["image format converter online", "jpg to png", "webp to jpg", "png to webp", "avif converter"],
  "image-filters": ["image filters online", "apply photo filter", "image effects", "grayscale sepia filter"],
  "image-splitter": ["split image online", "image grid splitter", "crop image into grid", "image slicer"],
  "unit-converter": ["unit converter online", "length converter", "weight converter", "temperature converter", "metric converter"],
  "html-formatter": ["html formatter online", "format html", "beautify html", "prettier html", "html indent"],
  "css-formatter": ["css formatter online", "format css", "beautify css", "css pretty print", "minify css"],
  "javascript-formatter": ["javascript formatter online", "js beautifier", "prettier javascript", "format js code", "js formatter"],
  "csv-formatter": ["csv formatter online", "format csv", "csv beautifier", "csv viewer", "clean csv data"],
  "csv-to-sql": ["csv to sql", "csv to insert statement", "generate sql insert", "create insert query from csv"],
  "sqlite-viewer": ["sqlite viewer online", "open sqlite file", "browse sqlite database", "sqlite to csv", "sqlite query tool"],
  "pdf-merge": ["merge pdf online", "combine pdf files", "merge pdf free", "join pdf documents"],
  "pdf-split": ["split pdf online", "separate pdf pages", "extract pages from pdf", "split pdf by page"],
  "pdf-editor": ["edit pdf online", "annotate pdf free", "add text to pdf", "highlight pdf pages", "draw on pdf"],
  "svg-formatter": ["svg formatter online", "format svg code", "beautify svg", "pretty print svg", "indent svg"],
  "svg-to-png": ["svg to png converter", "convert svg to png online", "svg to png free", "rasterize svg"],
};

export function toolKeywords(tool: ToolConfig): string[] {
  const words = tool.name
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => /^[a-z0-9]+$/.test(w));
  const fromName = [...new Set(words)].map((w) => `${w} tool`);
  const categoryKw = CATEGORY_KEYWORDS[tool.category] ?? [];
  return [
    ...(TOOL_KEYWORDS[tool.slug] ?? []),
    ...fromName,
    ...categoryKw,
    ...GENERIC_KEYWORDS,
  ];
}

export function toolTitle(tool: ToolConfig): string {
  const CAT_NOUNS: Record<string, string> = {
    compress: "compression",
    convert: "conversion",
    generate: "generator",
  };
  const CUSTOM_TITLES: Record<string, string> = {
    "html-to-image": "HTML to Image online — convert HTML to PNG, JPG or WebP",
    "pdf-protect": "Password Protect PDF online — free PDF lock tool",
    "pdf-unlock": "Unlock PDF online — remove a PDF password for free",
    "pdf-metadata": "View PDF Metadata online — free PDF inspector",
    "pdf-to-excel": "PDF to Excel — convert a PDF table to XLSX or CSV free",
    "pdf-to-markdown": "PDF to Markdown — extract PDF text into .md free",
    "pdf-ocr": "OCR PDF online — recognize text in scanned PDFs free",
    "pdf-compare": "Compare PDFs online — free PDF text diff tool",
    "pdf-auto-redact": "Auto-Redact PDF online — black out sensitive words free",
    "pdf-redact": "Redact PDF Online — free blackout tool, nothing uploaded",
    "pdf-flatten": "Flatten PDF online — rasterize pages so text can't be copied",
    "pdf-overlay": "Overlay PDF online — stamp one PDF onto another free",
    "pdf-remove-annotations": "Remove PDF Annotations Online — strip comments, links & fields",
    "html-to-pdf": "HTML to PDF Online — convert HTML to a selectable-text A4 PDF, free",
    "md-to-html": "Markdown to HTML Online — sanitized HTML with copy and .html download",
    "pdf-scale-pages": "Scale PDF Pages Online — resize every page, text stays selectable",
    "csv-json":
      "CSV to JSON online \u2014 an RFC 4180 parser that says what it decided: quoted commas, embedded newlines, doubled quotes, CRLF, LF, CR and a UTF-8 BOM, every value kept as a string, ragged rows and duplicate headers reported rather than smoothed over, and your CSV never uploaded",
    "json-to-typescript":
      "JSON to TypeScript types online \u2014 a first draft from one sample: one export interface for the root and one for every nested object, array elements merged into a single shape, a missing key marked optional while a JSON null stays a required null, reserved root names replaced with Root and the replacement said out loud, every generated name checked for uniqueness and resolution before the result is called Generated, caps of 200,000 characters, 64 nesting levels, 200,000 values and 400,000 characters of generated code refused with their real numbers, and nothing uploaded",
    "jwt-decoder":
      "JWT Decoder online — split a token into header, payload and signature and read its claims, decoded in your browser and never verified",
    "image-ocr":
      "OCR Online — read text from PNG, JPEG, GIF, WebP and BMP images in 12 languages, with the format confirmed from the file's real header bytes, disclosed 25 MB / 16 MP / 8192 px caps refused with their actual numbers, live progress from the recognizer's own five stages with a working Cancel, the engine's own confidence score reported as the engine's opinion rather than a claim of accuracy, one-click copy and a .txt download, and Tesseract running as WebAssembly on your device with the image never uploaded",
    "image-editor":
      "Image Editor Online — crop, rotate, mirror, resize, adjust, filter and annotate an image in your browser, then export PNG, JPEG or WebP, with exact geometry, a 30-step undo, disclosed 25 MB / 16 MP / 8192 px caps that refuse rather than shrink, and every limit stated",
  };
  if (CUSTOM_TITLES[tool.slug]) return CUSTOM_TITLES[tool.slug];
  const cat = tool.category.toLowerCase();
  const noun = CAT_NOUNS[cat];
  const suffix = noun
    ? ` ${noun}`
    : cat.endsWith("s") || cat.includes("&")
      ? ""
      : " tool";
  return `${tool.name} online — free${suffix}`;
}

export function buildToolMetadata(tool: ToolConfig): Metadata {
  const url = `${SITE_URL}/tools/${tool.slug}`;
  return {
    title: toolTitle(tool),
    description: `${tool.description} 100% free, runs entirely in your browser — nothing is uploaded.`,
    keywords: toolKeywords(tool),
    alternates: {
      canonical: `/tools/${tool.slug}`,
    },
    openGraph: {
      title: toolTitle(tool),
      description: tool.description,
      url,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: toolTitle(tool),
      description: tool.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function toolJsonLd(tool: ToolConfig) {
  const url = `${SITE_URL}/tools/${tool.slug}`;
  const TOOL_FEATURE_LIST: Record<string, string> = {
    "csv-json":
      "CSV to JSON converter that runs entirely in your browser \u2014 a real RFC 4180 parser written out by hand, not a split on a comma: quoted cells that contain the delimiter, embedded line breaks inside a quoted cell, doubled quotes inside a quoted cell, CRLF, LF and bare CR line endings, a leading UTF-8 byte order mark and a trailing line ending all handled as named cases \u2014 a double quote in the middle of an unquoted field is reported as an anomaly with its record, field and character position rather than silently accepted \u2014 delimiter auto-detection for comma, semicolon, tab and pipe that reports its own confidence (high when one delimiter is in every sampled record and no other candidate appears, medium when it is the only one present, low when another appears too) with a manual override \u2014 a header-row toggle so keys come from the first row or are generated as column1, column2 with the column count taken from the widest record \u2014 no type inference at all: every value is a JSON string, so 00123 keeps its leading zeros, TRUE stays TRUE and a date in the export's own format is not reformatted \u2014 ragged rows surfaced rather than smoothed over, a short row's missing cells written as JSON null and a long row's surplus values kept in a named _surplus array, with the count of each reported \u2014 duplicate header names de-duplicated deterministically as name (2), name (3) with every rename listed \u2014 2- or 4-space indentation and a live row, column and byte count measured on the exact document that Copy and Download hand over \u2014 a bounded data preview that is labelled as a preview and renders cell text as escaped text only, never markup \u2014 caps of 5,242,880 characters of text, 5 MB per file, 20,000 rows, 512 columns per row and 100,000 characters per cell, each refused with its real numbers before any parsing work starts \u2014 and no network request of any kind with your CSV",
    "json-to-typescript":
      "JSON to TypeScript type generator that runs in your browser and reads only the one sample you paste \u2014 a first draft to edit, not a schema: the root object becomes one export interface and every nested object gets its own named interface named for the path that reached it (User, then UserProfile, then UserProfileAddress) rather than a nested inline type \u2014 an array of objects is merged into a single element shape, so a key missing from any element is marked optional while a key whose shapes disagree becomes a union of what was actually seen, and no array is ever typed as a generic \u2014 a JSON null is a value, so it is required and renders as null rather than any or an optional marker \u2014 an empty object is Record<string, never> and an empty array is unknown[], because a member-less interface would accept every object \u2014 a root name that is a reserved word or a built-in type like Record is replaced with Root and the substitution is stated on screen instead of being silent \u2014 keys that are not legal identifiers are sanitized and de-duplicated deterministically as a_b and a_b_2 \u2014 every generated name is checked for duplicates and for resolution before the result is called Generated, so output that would not compile is never shown with a green badge \u2014 caps of 200,000 characters of input, 64 nesting levels, 200,000 values and 400,000 characters of generated code, each refused with its real numbers \u2014 an interface and field count on screen, copy, a .ts download, Load sample and Clear \u2014 and no network request of any kind with your JSON",
    "jwt-decoder":
      "JWT decoder that runs in your browser and never verifies anything — the signature is not checked, no secret or public key is held, no issuer is contacted and no JWKS endpoint is fetched, so what you see is the token's own untrusted text and nothing more — real base64url decoding (URL-safe alphabet, no '=' padding, and a character outside the alphabet refused with its exact position rather than dropped) rather than a forgiving atob — a structure report naming every dot-separated segment, its encoded length, its decoded byte length and whether it decoded — non-JWT input refused with a real reason: a segment count other than three, a five-segment JWE, a header that is not a JSON object, or a segment that is not valid UTF-8 or not valid JSON — exp, nbf, iat and auth_time shown as absolute UTC dates with live 'expires in' / 'expired' / 'not valid for another' readings — registered claims iss, sub, aud, exp, nbf, iat and jti surfaced first with the missing ones listed as missing — payloads that are a JSON array or a scalar decoded and described instead of treated as broken — copy buttons for the raw token, the header and the payload — a 262,144 character (256 KB) input cap refused before any decoding — no sample token pre-loaded — and no network request of any kind: the token is decoded in the tab and never uploaded",
    "image-ocr":
      "OCR online that runs Tesseract as WebAssembly inside your tab — the image is decoded and read on your device and is never uploaded, and the engine, its WebAssembly core and the language model are all served from this site's own origin rather than a third-party CDN — 12 languages (English, Spanish, French, German, Portuguese, Italian, Russian, Hindi, Arabic, Chinese (simplified), Japanese and Korean), one model per run, downloaded on that language's first use and cached by the browser afterwards with its size shown before you start — PNG, JPEG, GIF, WebP and BMP, with the format confirmed from the file's real header bytes before the image is decoded — 25 MB per file, 16 megapixels per image and 8192 px on the long side, all three refused with the file's real numbers instead of a silent crop or downsample — live progress from the recognizer's own five stages and a Cancel that stops the run — the engine's own confidence score shown with a plain description of what it means, because OCR is a guess and a large photo is downsampled by the engine while EXIF rotation is not applied — one-click copy of the cleaned text and a .txt download named <image>-ocr-<language>.txt",
    "image-editor":
      "Image editor that runs in your browser with the image never uploaded — exact 90-degree rotation, horizontal and vertical mirroring, and cropping, which move pixels instead of resampling them — a uniform 10% to 400% resize that applies one scale to both axes so nothing is stretched — brightness, contrast and saturation plus grayscale, sepia, invert, cool and warm filters computed per pixel in this tab and baked into the export — brush, line, rectangle, arrow and text annotations recorded in the image's own coordinates, so they travel through a later crop, rotation or resize — a 30-step undo and a reset — PNG, JPEG and WebP export with the encoder's own 0.30 to 1.00 quality argument on the two lossy formats and no quality slider on PNG — a 25 MB input cap, a 16 megapixel and 8192 px per-side output budget, and an 8 px minimum side, every one refused with the largest scale that would fit rather than quietly shrunk — the file named for what it actually contains, and the honest list of what is not supported: no layers, no PSD, no healing, no AI upscaling, no HEIC, AVIF or RAW, GIF and animated WebP flattened to their first frame, and no EXIF, GPS, timestamp or ICC profile carried through",
    "md-to-html":
      "CommonMark and GitHub-flavored conversion — headings, lists, tables, fenced code, task lists, strikethrough, quotes, links and images — where the fragment is sanitized against an allowlist before the HTML pane, the Preview tab, Copy and the standalone .html download all show the same string, with a disclosed 200,000 character cap and nothing uploaded",
    "html-to-pdf":
      "Headings, paragraphs, lists, tables, blockquotes and code laid out across A4 pages as real selectable text — no screenshots, no image embedding, 200 KB and 200 page caps, everything computed locally",
    "html-to-image":
      "A live capture-box preview measured with ResizeObserver before anything is drawn, a device-pixel scale from 1x to 4x in half steps projected to an exact floor(css px x scale) output size, PNG, JPEG and WebP with the lossless and lossy trade-offs stated, a 16 MP pixel budget and an 8192 px single-side limit that lower the scale instead of refusing it — never below 1x, and always disclosed, automatic download plus clipboard copy and a re-download of the identical bytes, an allowlist sanitizer that removes scripts, frames, form controls, inline SVG, event handlers, javascript: URLs and executable CSS before the preview and the capture both render the same markup, overflow refused rather than silently cropped, white compositing, an honest note that this is a canvas 2D re-draw rather than a screen photograph and that filter, backdrop-filter, mix-blend-mode, conic and repeating gradients, object-fit and non-CORS images do not come through, a 200 KB input cap, and no request is ever made for your markup",
    "diff-checker":
      "Side-by-side and unified diff views, word- and character-level highlighting, ignore-case and whitespace options, unified-diff copy — all in your browser",
    "text-size-calculator":
      "Live UTF-8 and UTF-16 byte counts, character, word, line and whitespace metrics, exclude-whitespace sizing, JSON minify and beautify with copy buttons, and on-disk file byte measurement — all in your browser",
    "regex-tester":
      "Live match highlighting, flag toggles, numbered and named capture group breakdowns, a token quick-reference panel, and a safety gate against catastrophic backtracking — entirely in your browser",
    "timestamp-converter":
      "Unix timestamps to local time (with timezone and offset), UTC, ISO 8601 and HTTP dates, plus a reverse date-to-timestamp converter with 10/13-digit auto-detection, a live Unix time counter and one-click copy — all in your browser",
    "hash-generator":
      "Instant SHA-1, SHA-256, SHA-384 and SHA-512 hashes of any text via the Web Crypto API — debounced live updates, lowercase hexadecimal output, per-algorithm and copy-all buttons, computed locally with nothing uploaded",
    "markdown-preview":
      "Live CommonMark and GitHub Flavored Markdown preview with tables, task lists, strikethrough and auto-linked URLs, sanitized HTML output, character/word/reading-time counts, drafts auto-saved in your browser, and HTML copy or standalone download — all client-side",
    "html-minifier":
      "Whitespace-safe HTML minification that preserves pre, textarea, script and style content and quoted attribute values, conditional-comment preservation, pretty-print formatting, byte-accurate size and savings, HTML file open and download — all in your browser",
    "uuid-generator":
      "Cryptographically random UUID v4 generation with a 1-to-100 count slider, uppercase and no-hyphens variants that re-render instantly, per-row and copy-all buttons, and zero uploads — everything runs locally in your browser",
    "word-counter":
      "Real-time word, character (with and without spaces), sentence, paragraph, line and unique-word counts plus reading and speaking time — sentence detection ignores decimals and abbreviations, a 1,000,000-character limit keeps large pastes responsive, and everything runs locally in your browser",
    "lorem-ipsum":
      "Classic lorem ipsum paragraphs, sentences or words from 1 to 50 units, each batch opening with 'Lorem ipsum dolor sit amet', no adjacent word repeats, auto-regeneration on any change, one-click copy and fully client-side generation",
    "color-converter":
      "Instant conversion between HEX (3/4/6/8-digit), RGB/RGBA and HSL/HSLA with alpha support, automatic out-of-range clamping, a live swatch that keeps the last valid color, per-format copy buttons — all in your browser",
    "css-cursor":
      "Live preview of all 36 CSS cursor keywords on an interactive hover target, a custom PNG or CUR cursor image loaded from your device with a fallback keyword, and one-click copy of the ready-made cursor declaration — entirely in your browser",
    "gzip-tool":
      "Gzip, deflate and deflate-raw compression using the native Compression Streams API, compression ratio and size display, Base64 or JSON-payload output, automatic format detection on decompression with binary detection, and file compress/decompress — zero server calls",
    "image-to-pdf":
      "Combine JPG, PNG, WebP, BMP and GIF images into a single multi-page PDF with drag-and-drop and file-browser adding, move-button reordering, fit-to-image pages or A4/Letter with a custom margin — all processed locally in your browser",
    "pdf-to-image":
      "Render PDF pages as PNG or JPEG images at a 1–4x output scale (about 72–288 PPI), choose a page range like 1-3,5, preview the first 12 pages, and download single pages or a ZIP of all selected pages — all processed locally in your browser",
    "word-to-pdf":
      "Render .docx documents into a paginated A4 PDF in your browser — parse, preview the extracted content, convert, and download; drag-and-drop supported with no uploads",
    "pdf-to-text":
      "Extract the embedded text layer of a PDF to plain text in reading order — optional page ranges, copy to clipboard or download as .txt, fully client-side",
    "pdf-to-ppt":
      "Render each PDF page as a full-slide snapshot image in a 16:9 PowerPoint with an optional page range, a 1–3x image-quality slider, previews of the first 12 slides, and a one-click .pptx download — fully client-side with nothing uploaded",
    "pdf-rotate":
      "Rotate every page of a PDF 90° clockwise, 90° counter-clockwise, or 180° in one click, with chained rotations continuing from the current orientation up to 270°, each result downloaded instantly — lossless and fully client-side with nothing uploaded",
    "pdf-crop":
      "Trim the top, right, bottom, and left margins of a PDF by 0–45% with four sliders, a live overlay on a page-1 preview showing exactly what stays, and one click that applies the same cut to every page following each page's own rotation — cropping is non-destructive and fully client-side with nothing uploaded",
    "pdf-protect":
      "Require a password to open a PDF, encrypted locally with AES-256, plus optional restrictions that block printing, copying, editing or annotating; a 5–127 character password with confirmation and an honest note that restrictions rely on the reader; everything runs in your browser with nothing uploaded",
    "pdf-unlock":
      "Remove a known password from a PDF and download an unlocked copy — accepts either the open (user) or owner password, supports AES-256 (revision 6) and RC4, strips permission restrictions in the same pass, verifies the result is a valid unlocked PDF, and runs entirely on your device with nothing uploaded",
    "pdf-metadata":
      "Read the metadata a PDF actually stores — page count, title, author, subject, keywords, creator, producer, PDF-standard and XMP creation/modification dates, format version and any custom Info entries — deduplicated and shown with no invented values, fully in your browser with nothing uploaded",
    "pdf-remove-blank-pages":
      "Detect pages with negligible ink in a PDF, review them as thumbnails, toggle any page on or off, and rebuild the file without the selected pages — a heuristic-based blank-page detector that runs entirely in your browser with nothing uploaded",
    "pdf-remove-pages":
      "Preview every PDF page as a thumbnail, tap the pages to delete or use select-all, and download a rebuilt PDF containing only the pages you keep — fully client-side with nothing uploaded",
    "pdf-watermark":
      "Stamp one centered text watermark on every page of a PDF with tunable size (12–120 pt), opacity (1–100%) and angle, using a fixed bold-Helvetica font that fits within the page width and respects page rotation — fully client-side with nothing uploaded",
    "pdf-page-numbers":
      "Add a page number to every page of a PDF in one of six corner positions, with a 8–24 pt size slider, a plain or “n / total” label, an optional starting number offset, and placement that follows each page's own rotation so mixed portrait/landscape files stay aligned — fixed dark-grey Helvetica, fully client-side with nothing uploaded",
    "text-to-pdf":
      "Word-wrapped A4 pages with automatic page breaks, a 10–24 pt font-size slider, a live character counter and a one-click download of a standard PDF generated entirely in your browser with nothing uploaded",
    "pdf-to-excel":
      "Reconstruct a PDF's text layer into spreadsheet rows and columns, split cells at layout gaps, preview the grid, and download as .xlsx or .csv — cells exported as text, entirely in your browser with nothing uploaded",
    "pdf-to-markdown":
      "Extract a PDF's text layer into a Markdown file (or its HTML rendering) with best-effort headings, bullet lists and paragraph breaks, preserving reading order for rotated pages, computed entirely in your browser with nothing uploaded",
    "pdf-ocr":
      "Recognize printed text in scanned or image-based PDF pages with on-device Tesseract in 12 languages (English, Spanish, French, German, Italian, Portuguese, Russian, Hindi, Arabic, Chinese, Japanese, Korean), copy or download the result as .txt — your file never leaves your browser",
    "pdf-compare":
      "Upload 2–5 PDFs and compare their embedded text layers page by page against the file you mark as original, with added and removed lines highlighted, optional ignore-case and ignore-whitespace matching, a show-changes-only filter, a downloadable .txt diff report, and a 100 MB / 200 page-per-file cap — computed entirely in your browser with nothing uploaded",
    "pdf-auto-redact":
      "Find every occurrence of a name, number or phrase in a PDF's text layer and cover it with a solid black box — case-insensitive by default with optional whole-word and regex modes, red-marked page previews, a per-page match count and a confirm step before anything is drawn, capped at 100 MB / 200 pages / 100 matches per file and computed entirely in your browser with nothing uploaded",
    "pdf-redact":
      "Draw one or more black redaction rectangles on each page preview, or add regions by exact page / x / y / width / height in points; regions are physically stamped into the page so covered text can no longer be seen, searched, or copy-pasted, with per-page region lists, remove and clear actions, an honest limits disclaimer, a 100 MB file cap and 200-page region editing — entirely in your browser with nothing uploaded",
    "pdf-flatten":
      "Rasterize every page of a PDF into a single image so the text can no longer be selected, searched, copied or edited — three disclosed settings (96 DPI JPEG, 150 DPI JPEG, 200 DPI lossless PNG), original page size and orientation preserved, output size and change vs. the original reported, links, form fields, annotations and source metadata not carried over, no OCR layer added, capped at 100 MB and 200 pages — computed entirely in your browser with nothing uploaded",
    "pdf-overlay":
      "Stamp one PDF onto another — every page or a range like 1-3,7 — with eight position presets (stretch, centre and six corners), X and Y offsets in PDF points, 5-100% opacity, cycle or repeat-first-page stamp mapping, a live preview of the first stamped page with a geometry readout, placement measured on each page's own visible box and page rotation, off-page refusals before anything is drawn, a disclosure that embedded stamp text stays extractable and searchable, a note that a digital signature on the base does not survive the re-save, and a 100 MB / 200 page cap per file — computed entirely in your browser with nothing uploaded",
    "pdf-scale-pages":
      "Scale every page of a PDF by one percentage from 10% to 400%, with the page boxes (media, crop, bleed, trim, art), the content and the annotation geometry all scaled by the same factor so nothing is cropped or stretched, a live before/after page-size preview in points and inches, a uniform scale that preserves the aspect ratio, content scaled rather than rasterized so text stays selectable, searchable and copyable, page rotation and form fields kept, a result panel that reports the new page size, output size and any mixed page sizes, honest limits (not a page-size converter, a digital signature does not survive the re-save, and form-field appearance streams are not re-rendered), a 100 MB / 200 page cap, and password-protected files routed to PDF Unlock — computed entirely in your browser with nothing uploaded",
    "pdf-remove-annotations":
      "Strip the whole annotation layer off a PDF — comments, highlights, underlines, stamps, sticky notes, popups, links and form fields — with the total and a per-page breakdown shown before you confirm, an optional keep-interactive-form-fields switch, the removed annotation objects and the popups, reply threads and appearance streams they owned pruned from the file rather than merely unlinked, page text, images, layout, bookmarks and source metadata left untouched, a result panel with a re-download, honest limits (a filled field value stored only in the field disappears with it, an XFA/JavaScript form loses its AcroForm entry, a signed file comes out no longer signed, and it is not a redaction tool), a 100 MB / 200 page cap — computed entirely in your browser with nothing uploaded",
    "px-rem":
      "Bidirectional px to rem and rem to px conversion against a root font-size from 8px to 24px — both directions update as you type, 14.5px reads exactly 0.90625rem at a 16px base, each result has its own copy button (disabled when a field is empty or a value exceeds 1,000,000), and a reference table of 20 common pixel values with a live true-size text preview — all calculated in your browser with nothing uploaded",
    "http-status":
      "A searchable reference of the IANA-registered HTTP status codes from 1xx through 5xx — each shown with its registered reason phrase and a plain-English description — searchable by number, name or description word and filterable to a single class (1xx–5xx), with non-registered codes such as 599 clearly marked unofficial, WebDAV codes (207, 423, 424, 507) and newer registrations (425, 451) included, and everything loaded client-side with nothing transmitted",
  };
  const featureList =
    TOOL_FEATURE_LIST[tool.slug] ??
    (tool.slug === "pdf-compressor"
      ? tool.description
      : tool.category.toLowerCase() === "generate"
        ? "Format, convert and generate — all in your browser"
        : tool.category.toLowerCase() === "convert"
          ? "Format, convert and generate — all in your browser"
          : `Format, convert, generate and ${tool.category.toLowerCase()} — all in your browser`);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        name: tool.name,
        url,
        description: tool.description,
        applicationCategory: "UtilitiesApplication",
        operatingSystem: "Web",
        browserRequirements: "Requires JavaScript. Works in all modern browsers.",
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "USD",
          availability: "https://schema.org/InStock",
        },
        featureList,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Tools",
            item: `${SITE_URL}/#tools`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: tool.name,
            item: url,
          },
        ],
      },
    ],
  };
}

export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
      },
      {
        "@type": "CollectionPage",
        name: `${SITE_NAME} — Free online developer tools`,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        about: [...CATEGORIES],
        numberOfItems: TOOLS.length,
      },
      {
        "@type": "Organization",
        name: SITE_NAME,
        url: SITE_URL,
      },
      {
        "@type": "ItemList",
        name: "All BrainCoder tools",
        numberOfItems: TOOLS.length,
        itemListElement: TOOLS.map((tool, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}/tools/${tool.slug}`,
          name: tool.name,
        })),
      },
    ],
  };
}

export const HOME_FAQ = [
  {
    question: "Are my files uploaded when I use these tools?",
    answer:
      "No. Every tool runs 100% in your browser using client-side JavaScript and WebAssembly. Your files never leave your device — there is no upload step and no storage on our servers.",
  },
  {
    question: "Why is BrainCoder free?",
    answer:
      "The tools are free forever because they run locally on your machine. There are no servers to pay for per user, so we don't need accounts, subscriptions or ads.",
  },
  {
    question: "Do I need to create an account?",
    answer:
      "No sign-up is required. Open any tool and start using it immediately — everything lives in your browser tab, with nothing to save or sync.",
  },
  {
    question: "Which browsers are supported?",
    answer:
      "All modern browsers work: Chrome, Edge, Firefox and Safari on desktop and mobile. Your files are processed with the WebAssembly core, so no plugin or download is needed.",
  },
  {
    question: "Can I use these tools offline?",
    answer:
      "Many tools run fully offline once the page has loaded, since processing happens locally. Encoders, hashes, generators and text tools generally need no connection at all.",
  },
  {
    question: "What tools can I find on BrainCoder?",
    answer:
      "123 free utilities across 8 categories — compress, convert, encode & decode, developer, media & design, generate, text tools and office — plus step-by-step guides for common tasks like merging PDFs.",
  },
] as const;

export function homeFaqJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: HOME_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function guideKeywords(guide: {
  title: string;
  keywords: string[];
}): string[] {
  return [...guide.keywords, ...GENERIC_KEYWORDS];
}

export function buildGuideMetadata(guide: {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
}): Metadata {
  const url = `${SITE_URL}/guides/${guide.slug}`;
  return {
    title: guide.title,
    description: guide.description,
    keywords: guideKeywords(guide),
    alternates: {
      canonical: `/guides/${guide.slug}`,
    },
    openGraph: {
      title: guide.title,
      description: guide.description,
      url,
      siteName: SITE_NAME,
      type: "article",
      locale: "en_US",
    },
    twitter: {
      card: "summary_large_image",
      title: guide.title,
      description: guide.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export function guideJsonLd(guide: {
  slug: string;
  title: string;
  description: string;
  published: string;
  updated: string;
}, tool: { slug: string; name: string }) {
  const url = `${SITE_URL}/guides/${guide.slug}`;
  const toolUrl = `${SITE_URL}/tools/${tool.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: guide.title,
        description: guide.description,
        datePublished: guide.published,
        dateModified: guide.updated,
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": url,
        },
        author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        publisher: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
        about: { "@type": "WebApplication", name: tool.name, url: toolUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Guides",
            item: `${SITE_URL}/guides`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: guide.title,
            item: url,
          },
        ],
      },
    ],
  };
}

export function guidesIndexJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SITE_NAME} Guides — how-to articles for online tools`,
    url: `${SITE_URL}/guides`,
    description: "Step-by-step guides for using free online tools: compress, merge and split PDFs.",
  };
}

export function faqJsonLd(
  faq: { question: string; answer: string }[],
  toolName: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    name: `${toolName} — Frequently Asked Questions`,
    mainEntity: faq.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
}

export function howToJsonLd(
  steps: { step: string; description: string }[],
  toolName: string,
  toolUrl: string,
) {
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to use ${toolName}`,
    step: steps.map((s, i) => ({
      "@type": "HowToStep",
      position: i + 1,
      name: s.step,
      text: s.description,
    })),
    about: {
      "@type": "WebApplication",
      name: toolName,
      url: toolUrl,
    },
  };
}

export function buildCategoryMetadata(category: string, slug: string): Metadata {
  const keywords = CATEGORY_KEYWORDS[category];
  return {
    title: `${category} tools online — free no-upload ${category.toLowerCase()} utilities`,
    description: `${CATEGORY_DESCRIPTIONS[category] ?? `Free ${category.toLowerCase()} tools`} All run in your browser — nothing is uploaded, no sign-up.`,
    keywords: [...(keywords ?? []), ...GENERIC_KEYWORDS],
    alternates: {
      canonical: `/categories/${slug}`,
    },
    openGraph: {
      title: `${category} tools — ${SITE_NAME}`,
      description: CATEGORY_DESCRIPTIONS[category] ?? category,
      url: `${SITE_URL}/categories/${slug}`,
      siteName: SITE_NAME,
      type: "website",
      locale: "en_US",
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}

export const CATEGORY_DESCRIPTIONS: Record<string, string> = {
  Compress:
    "Compress PDFs, images and text in your browser. Size savings and quality trade-offs depend on the tool, settings and source file.",
  Convert:
    "Turn formats instantly: image to PDF, HTML to PDF, JSON to CSV, markdown to HTML and more.",
  "Encode & Decode":
    "Base64, URL, JWT, hashes and encryption — encode and decode without uploading a single byte.",
  Developer:
    "Format JSON and SQL, test regex, diff code, check HTTP statuses and calculate checksums.",
  "Media & Design":
    "Edit images, generate QR codes, gradients and box shadows right in your browser.",
  Generate:
    "UUIDs, passwords, random numbers, lorem ipsum and more, generated locally in a click.",
  "Text Tools":
    "Count words, convert case, clean and sort lines, preview markdown — all without uploads.",
  Office:
    "Work with CSV, SQLite, Word, Excel and PowerPoint files without ever sending them to a server.",
};

export function categoryJsonLd(category: string, slug: string) {
  const url = `${SITE_URL}/categories/${slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${category} tools online`,
        url,
        description: CATEGORY_DESCRIPTIONS[category],
        isPartOf: {
          "@type": "WebSite",
          name: SITE_NAME,
          url: SITE_URL,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: category,
            item: url,
          },
        ],
      },
    ],
  };
}
