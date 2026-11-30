
import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { useEffect } from 'react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
}

const buttonClass =
  'rounded border border-gray-300 px-3 py-1.5 text-sm text-gray-800 hover:bg-gray-100 disabled:opacity-40 dark:border-gray-600 dark:text-gray-100 dark:hover:bg-gray-700';

function RichTextEditor({ value, onChange, onBlur }: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        link: {
          openOnClick: false,
          autolink: true,
        },
      }),
    ],
    content: value || '',
    immediatelyRender: false,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    onBlur,
    editorProps: {
      attributes: {
        class:
            'min-h-36 p-3 text-gray-900 outline-none dark:text-gray-100 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1',
      },
    },
  });

  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value || '', { emitUpdate: false });
    }
  }, [editor, value]);

  if (!editor) {
    return (
      <div className="min-h-36 rounded-lg border border-gray-300 p-3 dark:border-gray-600">
        Завантаження редактора...
      </div>
    );
  }

  const setLink = () => {
    const previousUrl = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Введіть URL посилання', previousUrl || 'https://');

    if (url === null) return;

    if (url.trim() === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }

    try {
      const parsedUrl = new URL(url);

      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        throw new Error('Unsupported protocol');
      }

      editor
        .chain()
        .focus()
        .extendMarkRange('link')
        .setLink({ href: parsedUrl.href })
        .run();
    } catch {
      window.alert('Введіть коректне посилання, що починається з http:// або https://');
    }
  };

  return (
    <div className="overflow-hidden rounded-lg border border-gray-300 dark:border-gray-600">
      <div className="flex flex-wrap gap-2 border-b border-gray-300 bg-gray-50 p-2 dark:border-gray-600 dark:bg-gray-800">
        <button
          type="button"
          className={buttonClass}
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          aria-label="Жирний текст"
        >
          <strong>Ж</strong>
        </button>

        <button
          type="button"
          className={buttonClass}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          aria-label="Курсив"
        >
          <em>К</em>
        </button>

        <button
          type="button"
          className={buttonClass}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          aria-label="Закреслений текст"
        >
          <s>З</s>
        </button>

        <button
          type="button"
          className={buttonClass}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          aria-label="Маркований список"
        >
          • Список
        </button>

        <button
          type="button"
          className={buttonClass}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          aria-label="Нумерований список"
        >
          1. Список
        </button>

        <button
          type="button"
          className={buttonClass}
          onClick={setLink}
          aria-label="Додати посилання"
        >
          Посилання
        </button>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}

export default RichTextEditor;
