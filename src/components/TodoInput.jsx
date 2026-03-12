import { useState } from "react";

function TodoInput({ addTodo, clearTodos }) {
  const [text, setText] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();

    const trimmedText = text.trim();
    if (!trimmedText) return;

    addTodo(trimmedText);
    setText("");
  };

  const isEmpty = text.trim() === "";

  return (
    <div className="input-area">
      <form className="input-row" onSubmit={handleSubmit}>
        <input
          type="text"
          id="todo-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="할 일을 입력하세요 (Enter도 됩니다)"
        />

        <button className="btn-add" type="submit" disabled={isEmpty}>
          추가
        </button>

        <button className="btn-clear" type="button" onClick={clearTodos}>
          전체 삭제
        </button>
      </form>
    </div>
  );
}

export default TodoInput;
