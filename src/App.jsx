import { useState, useEffect} from 'react'
import './App.css'

function App() {
  const [text, setText] = useState('');
  const [todo, setTodo] = useState(() => {
    const saved = localStorage.getItem('todo');
    return saved ? JSON.parse(saved) : [];
  });
  const [filter, setFilter] = useState(0); // 0 - all, 1 - completed, 2 - uncompleted
  const [sortType, setSortType] = useState(0); // 0 - default, 1 - asc, 2 - desc
  const [editIndex, setEditIndex] = useState(-1);
  const [editText, setEditText] = useState('');
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds((seconds) => seconds + 1);
    }, 1000);

    return () => clearInterval(interval);
  },[]);

  useEffect(() => {localStorage.setItem('todo', JSON.stringify(todo))}, [todo]);

  const addTodo = () => {
    if(text.trim() === '') return;

    const newTodo = {
      id: Date.now(),
      text: text,
      completed: false
    };

    setTodo([...todo, newTodo]);
    setText('');
  }

  const deleteTodo = (id) => {
    const newTodo = todo.filter((item) => item.id !== id);
    setTodo(newTodo);
  }

  const setCheck = (id) => {
    const newTodo = todo.map((item) => item.id === id ? {...item, completed: !item.completed} : item)
    setTodo(newTodo);
  }

  const changeFilter = (filterType) => {
    setFilter(filterType);
  }

  const getTodos = () => {
    let newTodo = [...todo];

    if (sortType === 1) newTodo.sort((a, b) => a.text.localeCompare(b.text));
    if (sortType === 2) newTodo.sort((a, b) => b.text.localeCompare(a.text));
    if (filter === 0) return newTodo;
    if (filter === 1) return newTodo.filter((item) => item.completed);
    if (filter === 2) return newTodo.filter((item) => !item.completed);
  }

  const changeSort = (sortType) => {
    sortType = (sortType + 1) % 3;
    setSortType(sortType);
  }

  const saveEdit = (id) => {
    if(editText.trim() === '') return;
    
    setTodo(todo.map((item) => item.id === id ? {...item, text: editText} : item));
    setEditIndex(-1);
    setEditText('');
  }

  const cancelEdit = (id) => {
    setEditIndex(-1);
    setEditText('');
  }

  const solvedCount = todo.filter((item) => item.completed).length;
  const totalCount = todo.length;
  const progressPercent = totalCount === 0 ? 0 : Math.round((solvedCount / totalCount) * 100);

  return (
    <div className = "App">
      <h1>Todo App</h1>

      <div className = "input-block">
        <input className = "input-field" type="text" value={text} onChange = {(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addTodo()} placeholder = "Новый todo"/>

        <button className = "add-btn" onClick={() => addTodo()}>Добавить</button>

        <p>Вы в приложении: {Math.floor(seconds/60)} минут {seconds%60} секунд</p>
      </div>

      <div className = "progress-block">
        <p>Завершено {solvedCount} из {totalCount}</p>
        <div style={{width: '15rem', height: '30px', backgroundColor: '#e0e0e0', borderRadius: '5px', overflow: 'hidden', margin: '20px'}}>
          <div style={{width: `${progressPercent}%`, height: '100%', backgroundColor: '#4caf50', transition: 'width 0.3s ease'}}></div>
        </div>
      </div>

      <div className = "filter-block">
        <button className = "all-btn" style = {filter === 0 ? {backgroundColor: '#a6c6f6'} : {}} onClick={() => changeFilter(0)}>Все</button>
        <button className = "completed-btn" style = {filter === 1 ? {backgroundColor: '#a6c6f6'} : {}} onClick={() => changeFilter(1)}>Завершенные</button>
        <button className = "uncompleted-btn" style = {filter === 2 ? {backgroundColor: '#a6c6f6'} : {}} onClick={() => changeFilter(2)}>Незавершенные</button>
        <button className = "sort-btn" onClick = {() => changeSort(sortType)}>{sortType === 0 ? 'Без сортировки' : sortType === 1 ? 'Сортировка по возрастанию' : 'Сортировка по убыванию'}</button>
      </div>

      {getTodos(todo).map((item) => (
        <div className = "todo-item" key={item.id}>
          {item.id === editIndex ?
            (<input autoFocus value={editText} onChange={(e) => {setEditText(e.target.value)}} onKeyDown={(e) => {
              if(e.key === 'Enter') saveEdit(item.id);
              if(e.key === 'Escape') cancelEdit();
            }}/>) : 
            (<span onDoubleClick={() => {setEditIndex(item.id);setEditText(item.text)}}>
              {item.text}
            </span>)
          }
          <div>
            <button style = {item.completed ? {backgroundColor: '#09e41f'} : {}} className = "check-btn" onClick={() => setCheck(item.id)}>✓</button>
            <button className = "delete-btn" onClick={() => deleteTodo(item.id)}>❌</button>
          </div>
        </div>
      ))}
    </div>
  )
}

export default App
