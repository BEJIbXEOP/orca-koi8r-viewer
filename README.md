# KOI8-R Viewer

Open, search and copy KOI8-R text without modifying the original bytes. Includes a read-only viewer and a local file picker.

Requires Orca 1.4.246 or later. In **Settings → Plugins**, search the Community catalog for **KOI8-R Viewer** by **bejibxeop**. Review the requested access before enabling it.

## Read a KOI8-R file

1. Open **KOI8-R** in the right sidebar and click **Открыть файл…** (Open file).
2. Choose the original file. The toolbar shows the viewer version, filename,
   size, displayed line count and extension.
3. Press **Ctrl/Cmd+F** and type a word. The counter shows the current match
   and the total found. In the example, the second of six matches is selected.

![KOI8-R search with the second match selected in a Cyrillic text file containing a box-drawing table](images/viewer.png)

| Action | Keys |
| --- | --- |
| Next or previous match | F3 or Shift+F3 |
| Move while the search field has focus | Enter or Shift+Enter |
| Clear the search field | Escape in the field |
| Copy selected text | Ctrl/Cmd+C |

Search is literal and case-insensitive. The viewer keeps up to 10,000 matches.

## Which view to open

The sidebar picker works for ordinary text files. A **KOI8-R** tab beside
**Source** is also available when Orca supplies the original bytes for a
supported extension. If you see only **Source**, use the sidebar picker.
Choose **Source** for UTF-8 files. The viewer always decodes as KOI8-R.

To try a sample, run this in a scratch directory with iconv installed, then
open `example.txt` from the sidebar and search for `кодировка`.

```sh
printf 'Привет, мир! Кодировка KOI8-R.\n' | iconv -f UTF-8 -t KOI8-R > example.txt
```

## Access and limits

The interface is in Russian. The viewer decodes files locally and is
read-only. Ctrl/Cmd+S displays a reminder. The **Source** editor operates
independently. This sandboxed plugin has no Node worker, network requests
or extra capabilities.

Files can be up to 64 MiB. The viewer displays the first 500,000 lines,
shortens lines longer than 50,000 characters and reports truncation in the
toolbar. Syntax highlighting is disabled above 300,000 characters or 9,000 lines.

## Development

The compiled editor is included. To rebuild from the repository root with Node.js 24 and npm, run `npm ci` and `npm run build`. Validate with `orca-ide plugin check .`. On systems where the Orca CLI is called `orca`, use that command instead.

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.txt)
