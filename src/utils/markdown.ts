
export type MarkdownFormat =
  | "bold"
  | "italic"
  | "underline"
  | "strikethrough"
  | "code"
  | "heading1"
  | "heading2"
  | "bulletList"
  | "numberedList"
  | "link"
  | "table";

export interface FormatResult {
  text: string;
  selectionStart: number;
  selectionEnd: number;
}

export function formatMarkdown(
  text: string,
  selectionStart: number,
  selectionEnd: number,
  format: MarkdownFormat
): FormatResult {
  const selectedText = text.slice(selectionStart, selectionEnd);
  const before = text.slice(0, selectionStart);
  const after = text.slice(selectionEnd);

  let prefix = "";
  let suffix = "";
  let content = selectedText;

  switch (format) {
    case "bold":
      prefix = "**";
      suffix = "**";
      content = selectedText || "bold text";
      break;

    case "italic":
      prefix = "*";
      suffix = "*";
      content = selectedText || "italic text";
      break;

    case "underline":
      prefix = "<u>";
      suffix = "</u>";
      content = selectedText || "underlined text";
      break;

    case "strikethrough":
      prefix = "~~";
      suffix = "~~";
      content = selectedText || "strikethrough text";
      break;

    case "code":
      prefix = "`";
      suffix = "`";
      content = selectedText || "code";
      break;

    case "heading1":
      prefix = "# ";
      content = selectedText || "Heading 1";
      break;

    case "heading2":
      prefix = "## ";
      content = selectedText || "Heading 2";
      break;

    case "bulletList":
      content = (selectedText || "List item")
        .split("\n")
        .map((line) => `- ${line}`)
        .join("\n");
      break;

    case "numberedList":
      content = (selectedText || "List item")
        .split("\n")
        .map((line, index) => `${index + 1}. ${line}`)
        .join("\n");
      break;

    case "link":
      prefix = "[";
      suffix = "](https://example.com)";
      content = selectedText || "Link text";
      break;

    case "table":
      content =
        "| Column 1 | Column 2 |\n" +
        "| --- | --- |\n" +
        "| Value 1 | Value 2 |";
      break;
  }

  // Handle headings without removing text before the selection.
  if (format === "heading1" || format === "heading2") {
    const lineStart = text.lastIndexOf("\n", selectionStart - 1) + 1;
    const newText =
      text.slice(0, lineStart) +
      prefix +
      text.slice(lineStart, selectionStart) +
      content +
      text.slice(selectionEnd);

    return {
      text: newText,
      selectionStart: lineStart + prefix.length,
      selectionEnd: lineStart + prefix.length + content.length,
    };
  }

  const formattedText = prefix + content + suffix;
  const newText = before + formattedText + after;

  return {
    text: newText,
    selectionStart: selectionStart + prefix.length,
    selectionEnd: selectionStart + prefix.length + content.length,
  };
}
