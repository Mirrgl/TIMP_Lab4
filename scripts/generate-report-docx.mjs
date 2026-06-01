import { Document, Paragraph, TextRun, ImageRun, HeadingLevel, Packer, AlignmentType } from "docx";
import fs from "fs";
import path from "path";
import { imageSize } from "image-size";

const REPORT_PATH = path.join(process.cwd(), "REPORT.md");
const SCREENSHOTS_DIR = path.join(process.cwd(), "screenshots");
const OUTPUT_PATH = path.join(process.cwd(), "Отчет_Лабораторная_работа_4.docx");

const text = fs.readFileSync(REPORT_PATH, "utf-8");
const lines = text.split(/\r?\n/);

const MAX_WIDTH_PX = 580;
const PX_TO_EMU = 9525;

function parseHeadingLevel(line) {
  if (line.startsWith("#### ")) return 4;
  if (line.startsWith("### ")) return 3;
  if (line.startsWith("## ")) return 2;
  if (line.startsWith("# ")) return 1;
  return 0;
}

function cleanLine(line) {
  // Remove markdown bold/italic markers for plain text (keep content)
  let s = line
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/`(.+?)`/g, "$1");
  // Remove <ref_file .../> tags entirely
  s = s.replace(/<ref_file\s+file="[^"]+"\s*\/>/g, "");
  // Remove markdown links [text](url) -> text
  s = s.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1");
  return s.trim();
}

function isTableRow(line) {
  return line.trim().startsWith("|") && line.trim().endsWith("|");
}

function tableRowToText(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim())
    .filter((c) => c && !/^[-:\s]+$/.test(c))
    .join("  |  ");
}

function isScreenshotLine(line) {
  return /screenshots\/[^\s)]+\.png/.test(line);
}

function extractScreenshotPath(line) {
  const m = line.match(/screenshots\/([^\s)]+\.png)/);
  if (!m) return null;
  return path.join(SCREENSHOTS_DIR, m[1]);
}

function makeImageParagraph(imgPath) {
  const buf = fs.readFileSync(imgPath);
  const dims = imageSize(buf);
  let w = dims.width;
  let h = dims.height;
  if (w > MAX_WIDTH_PX) {
    const ratio = MAX_WIDTH_PX / w;
    w = MAX_WIDTH_PX;
    h = Math.round(h * ratio);
  }
  return new Paragraph({
    spacing: { before: 200, after: 200 },
    children: [
      new ImageRun({
        data: buf,
        transformation: {
          width: w,
          height: h,
        },
      }),
    ],
  });
}

const children = [];
let codeBlock = false;
let tableBuffer = [];

function flushTable() {
  if (tableBuffer.length === 0) return;
  // skip separator rows (only dashes/colons)
  const rows = tableBuffer.filter((r) => {
    const cells = r.split("|").filter((c) => c.trim());
    return cells.some((c) => !/^[-:\s]+$/.test(c.trim()));
  });
  for (const row of rows) {
    const txt = tableRowToText(row);
    if (txt) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: txt, font: "Courier New", size: 20 })],
          spacing: { after: 60 },
        })
      );
    }
  }
  tableBuffer = [];
}

function flushPlainText(buffer) {
  if (!buffer.length) return;
  const txt = buffer.join(" ").trim();
  if (!txt) return;
  children.push(new Paragraph({ children: [new TextRun(txt)] }));
}

let plainBuffer = [];

for (let i = 0; i < lines.length; i++) {
  const raw = lines[i];

  if (raw.trim().startsWith("```")) {
    flushPlainText(plainBuffer);
    plainBuffer = [];
    codeBlock = !codeBlock;
    continue;
  }

  if (codeBlock) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: raw, font: "Courier New", size: 20 })],
        spacing: { after: 40 },
      })
    );
    continue;
  }

  if (isTableRow(raw)) {
    flushPlainText(plainBuffer);
    plainBuffer = [];
    tableBuffer.push(raw);
    continue;
  } else if (tableBuffer.length > 0) {
    flushTable();
  }

  const hLevel = parseHeadingLevel(raw);
  if (hLevel > 0) {
    flushPlainText(plainBuffer);
    plainBuffer = [];
    const title = cleanLine(raw.replace(/^#+\s+/, ""));
    const levelMap = {
      1: HeadingLevel.HEADING_1,
      2: HeadingLevel.HEADING_2,
      3: HeadingLevel.HEADING_3,
      4: HeadingLevel.HEADING_4,
    };
    children.push(
      new Paragraph({
        text: title,
        heading: levelMap[hLevel] || HeadingLevel.HEADING_2,
        spacing: { before: 240, after: 120 },
      })
    );
    continue;
  }

  if (isScreenshotLine(raw)) {
    flushPlainText(plainBuffer);
    plainBuffer = [];
    const imgPath = extractScreenshotPath(raw);
    if (imgPath && fs.existsSync(imgPath)) {
      children.push(makeImageParagraph(imgPath));
    } else if (imgPath) {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `[Скриншот не найден: ${imgPath}]`, italics: true })],
        })
      );
    }
    continue;
  }

  const cleaned = cleanLine(raw);
  if (!cleaned) {
    flushPlainText(plainBuffer);
    plainBuffer = [];
    continue;
  }

  plainBuffer.push(cleaned);
}

flushPlainText(plainBuffer);
flushTable();

const doc = new Document({
  sections: [
    {
      properties: {},
      children,
    },
  ],
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(OUTPUT_PATH, buffer);
console.log("DOCX сохранён:", OUTPUT_PATH);
