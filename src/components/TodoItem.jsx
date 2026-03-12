import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function TodoItem({ todo, toggleTodo, deleteTodo, editTodo }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(todo.text);

  const { attributes, listeners, setNodeRef, transform, transition } =
    useSortable({ id: todo.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleSave = () => {
    const trimmedText = editText.trim();
    if (!trimmedText) return;

    editTodo(todo.id, trimmedText);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setEditText(todo.text);
    setIsEditing(false);
  };

  return (
    <li ref={setNodeRef} style={style} className={todo.done ? "done" : ""}>
      <button
        type="button"
        className="drag-handle"
        {...attributes}
        {...listeners}
      >
        ☰
      </button>

      <input
        type="checkbox"
        checked={todo.done}
        onChange={(event) => toggleTodo(todo.id, event)}
      />

      {isEditing ? (
        <input
          className="edit-input"
          value={editText}
          onChange={(e) => setEditText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") handleCancel();
          }}
          autoFocus
        />
      ) : (
        <span>{todo.text}</span>
      )}

      {isEditing ? (
        <>
          <button type="button" onClick={handleSave}>
            저장
          </button>
          <button type="button" onClick={handleCancel}>
            취소
          </button>
        </>
      ) : (
        <>
          <button type="button" onClick={() => setIsEditing(true)}>
            수정
          </button>
          <button type="button" onClick={() => deleteTodo(todo.id)}>
            삭제
          </button>
        </>
      )}
    </li>
  );
}

export default TodoItem;
