# KOI8-R Viewer

Open, search and copy KOI8-R text without modifying the original bytes. Includes a read-only viewer and a local file picker.

Requires Orca 1.4.246 or later. In **Settings → Plugins**, search the Community catalog for **KOI8-R Viewer** by **bejibxeop**. Review the requested access before enabling it.

## Read a file

Open **KOI8-R** in the right sidebar and press **Открыть файл…** (Open file).
Choose the original file. Try the search field with `кодировка`. Use Enter or
F3 for the next match and Shift with either key for the previous one.
Escape clears the search. Use Ctrl/Cmd+C to copy a selection.

![Searching for Cyrillic text](images/viewer.png)

The viewer decodes the original bytes locally. It provides no save operation.
The regular Source tab is a separate editor. Orca may offer the KOI8-R tab
only for files it classifies as binary. The sidebar file picker also handles
ordinary text files. This is a manual choice of encoding. UTF-8 files belong
in Source.

## Access and limits

The interface is in Russian. This sandboxed plugin has no Node worker,
network requests or extra capabilities. The maximum document size is 64 MiB.
Very large files can have highlighting disabled or the display shortened.
The viewer reports truncation. Search is limited to 10,000 matches.

To create a sample on a system with iconv, run the following in a scratch directory.

```sh
printf 'Привет, мир! Кодировка KOI8-R.\\n' | iconv -f UTF-8 -t KOI8-R > example.txt
```

## Development

The compiled editor is included. To rebuild from the repository root with Node.js 24 and npm, run `npm ci` and `npm run build`. Validate with `orca-ide plugin check .`. On systems where the Orca CLI is called `orca`, use that command instead.

## License

[MIT](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.txt)
