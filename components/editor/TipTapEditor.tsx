'use client'

import { useEditor, EditorContent } from '@tiptap/react'
import { editorExtensions } from './editor-extensions'
import { EditorToolbar } from './EditorToolbar'

interface TipTapEditorProps {
  content: string
  onChange: (html: string) => void
}

export function TipTapEditor({ content, onChange }: TipTapEditorProps) {
  const editor = useEditor({
    extensions: editorExtensions,
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML())
    },
  })

  if (!editor) return null

  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <EditorToolbar editor={editor} />
      <div className="p-6 min-h-[400px] editor-area">
        <EditorContent editor={editor} />
      </div>
    </div>
  )
}
