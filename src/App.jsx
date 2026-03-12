import { useEffect, useMemo, useState } from "react";
import TodoInput from "./components/TodoInput";
import TodoList from "./components/TodoList";
import "./App.css";
import { DndContext, closestCenter } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  arrayMove,
} from "@dnd-kit/sortable";

function App() {
  const [todos, setTodos] = useState(() => {
    const saved = localStorage.getItem("todos");
    return saved ? JSON.parse(saved) : [];
  });
  const [filter, setFilter] = useState("all");
  const [darkMode, setDarkMode] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [deletedCompleted, setDeletedCompleted] = useState([]);

  // localStorage 불러오기
  useEffect(() => {
    const savedTodos = localStorage.getItem("todos");
    if (savedTodos) {
      setTodos(JSON.parse(savedTodos));
    }

    const savedDarkMode = localStorage.getItem("darkMode");
    if (savedDarkMode) {
      setDarkMode(JSON.parse(savedDarkMode));
    }
  }, []);

  // localStorage 저장
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  useEffect(() => {
    localStorage.setItem("darkMode", JSON.stringify(darkMode));
  }, [darkMode]);

  // body에 dark 클래스 토글
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark");
    } else {
      document.body.classList.remove("dark");
    }
  }, [darkMode]);

  // 스크롤 탑 버튼 표시
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // 정렬 함수
  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    setTodos((prev) => {
      const oldIndex = prev.findIndex((todo) => todo.id === active.id);
      const newIndex = prev.findIndex((todo) => todo.id === over.id);

      return arrayMove(prev, oldIndex, newIndex);
    });
  };

  // 벚꽃 생성
  useEffect(() => {
    const blossomContainer = document.querySelector(".blossom-container");
    if (!blossomContainer) return;

    const createBlossom = () => {
      const blossom = document.createElement("div");
      blossom.classList.add("blossom");
      blossom.textContent = "🌸";
      blossom.style.left = Math.random() * window.innerWidth + "px";
      blossom.style.animationDuration = 6 + Math.random() * 5 + "s";
      blossom.style.setProperty("--r", `${Math.random() * 360}deg`);

      blossomContainer.appendChild(blossom);

      setTimeout(() => {
        blossom.remove();
      }, 11000);
    };

    const intervalId = setInterval(createBlossom, 700);

    return () => clearInterval(intervalId);
  }, []);

  const createFlowerEffect = (x, y) => {
    const effectContainer = document.querySelector(".effect-container");
    if (!effectContainer) return;

    const flowers = ["🌸", "🌷", "💮"];

    for (let i = 0; i < 8; i++) {
      const flower = document.createElement("div");
      flower.classList.add("effect-flower");
      flower.textContent = flowers[Math.floor(Math.random() * flowers.length)];

      flower.style.left = `${x}px`;
      flower.style.top = `${y}px`;
      flower.style.setProperty("--x", `${Math.random() * 60 - 30}px`);
      flower.style.setProperty("--y", `${Math.random() * -60 - 10}px`);
      flower.style.setProperty("--r", `${Math.random() * 360}deg`);

      effectContainer.appendChild(flower);

      setTimeout(() => {
        flower.remove();
      }, 1500);
    }
  };

  const createConfetti = (x, y) => {
    const items = ["🎉", "✨", "💖"];

    for (let i = 0; i < 10; i++) {
      const confetti = document.createElement("div");
      confetti.classList.add("confetti");
      confetti.textContent = items[Math.floor(Math.random() * items.length)];

      confetti.style.left = `${x}px`;
      confetti.style.top = `${y}px`;
      confetti.style.setProperty("--x", `${Math.random() * 100 - 50}px`);
      confetti.style.setProperty("--y", `${Math.random() * -100}px`);

      document.body.appendChild(confetti);

      setTimeout(() => {
        confetti.remove();
      }, 1000);
    }
  };

  const addTodo = (text) => {
    if (!text.trim()) return;

    const newTodo = {
      id: Date.now(),
      text: text.trim(),
      done: false,
    };

    setTodos((prev) => [...prev, newTodo]);
  };

  const deleteTodo = (id) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const editTodo = (id, newText) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, text: newText } : todo)),
    );
  };

  const toggleTodo = (id, event) => {
    const checked = event.target.checked;

    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, done: checked } : todo)),
    );

    if (checked) {
      const rect = event.target.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      createFlowerEffect(centerX, centerY);
      createConfetti(rect.left, rect.top);
    }
  };

  const clearTodos = () => {
    setTodos([]);
  };

  // 완료 항목 삭제, 복구
  const clearCompleted = () => {
    const completedTodos = todos.filter((todo) => todo.done);

    if (completedTodos.length === 0) return;

    setDeletedCompleted(completedTodos);
    setTodos((prev) => prev.filter((todo) => !todo.done));
  };

  const restoreCompleted = () => {
    if (deletedCompleted.length === 0) return;

    setTodos((prev) => [...prev, ...deletedCompleted]);
    setDeletedCompleted([]);
  };

  const filteredTodos = useMemo(() => {
    if (filter === "active") {
      return todos.filter((todo) => !todo.done);
    }

    if (filter === "done") {
      return todos.filter((todo) => todo.done);
    }

    return todos;
  }, [todos, filter]);

  const totalCount = todos.length;
  const doneCount = todos.filter((todo) => todo.done).length;
  const remainingCount = totalCount - doneCount;

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <>
      <div className="blossom-container"></div>
      <div className="effect-container"></div>

      <div className="app">
        <div className="app-header">
          <h1>오늘의 기록</h1>
          <p>하나씩 차분하게 정리하기 🌸</p>

          <div className="summary">
            남은 할 일: <span>{remainingCount}</span>개
          </div>

          <button
            id="dark-toggle"
            type="button"
            onClick={() => setDarkMode((prev) => !prev)}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>

        <div className="mission-box">
          <strong>오늘의 기능 추가</strong>
          <label>
            <input type="checkbox" checked readOnly />할 일 추가, 수정, 삭제
          </label>
          <label>
            <input type="checkbox" checked readOnly />
            기록 자동 저장
          </label>
          <label>
            <input type="checkbox" checked readOnly />
            필터와 화면
          </label>
        </div>

        <TodoInput addTodo={addTodo} clearTodos={clearTodos} />

        <div className="status-box">
          <span>
            전체: <strong>{totalCount}</strong>
          </span>
          <span>
            완료: <strong>{doneCount}</strong>
          </span>
          <span>
            남은 할 일: <strong>{remainingCount}</strong>
          </span>
        </div>

        <div className="filter-box">
          <button
            type="button"
            className={`filter-btn ${filter === "all" ? "active" : ""}`}
            onClick={() => setFilter("all")}
          >
            🌸 All
          </button>
          <button
            type="button"
            className={`filter-btn ${filter === "active" ? "active" : ""}`}
            onClick={() => setFilter("active")}
          >
            🌱 Active
          </button>
          <button
            type="button"
            className={`filter-btn ${filter === "done" ? "active" : ""}`}
            onClick={() => setFilter("done")}
          >
            🌼 Done
          </button>
          <div className="action-row">
            <button
              type="button"
              className="btn-clear-completed"
              onClick={clearCompleted}
              disabled={!todos.some((todo) => todo.done)}
            >
              완료 정리
            </button>

            <button
              type="button"
              className="btn-restore-completed"
              onClick={restoreCompleted}
              disabled={deletedCompleted.length === 0}
            >
              되돌리기
            </button>
          </div>
        </div>

        <DndContext
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={filteredTodos.map((todo) => todo.id)}
            strategy={verticalListSortingStrategy}
          >
            <TodoList
              todos={filteredTodos}
              toggleTodo={toggleTodo}
              deleteTodo={deleteTodo}
              editTodo={editTodo}
            />
          </SortableContext>
        </DndContext>
      </div>

      {showScrollTop && (
        <button id="scroll-top" type="button" onClick={scrollToTop}>
          🌸
        </button>
      )}
    </>
  );
}

export default App;
