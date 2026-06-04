import StarterKit from '@tiptap/starter-kit'
import type { Extensions } from '@tiptap/react'

// Constrained to only the marks that html-to-pdf-nodes.tsx can convert.
// Do not add marks without updating the PDF converter.
export const editorExtensions: Extensions = [
  StarterKit.configure({
    heading: { levels: [1, 2, 3] },
    bold: {},
    italic: {},
    bulletList: {},
    orderedList: {},
    listItem: {},
    paragraph: {},
    hardBreak: {},
    // Disable unsupported marks
    code: false,
    codeBlock: false,
    strike: false,
    blockquote: false,
    horizontalRule: false,
  }),
]
