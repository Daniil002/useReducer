import { useEffect, useReducer } from 'react'; // Импортируем хуки useEffect и useReducer из React
import './App.css'; // Импорт стилей

// Начальное состояние нашего приложения
const initialState = {
  searchQuery: '',    // Строка поиска, что вводит пользователь
  currentUser: null,  // Данные найденного пользователя, пока пусто (null)
  loading: false,     // Флаг, который показывает, идет ли загрузка
  error: null,        // Ошибка, если пользователь не найден или есть проблемы с сетью
};

// Редуктор — функция, которая меняет состояние в зависимости от действия (action)
function reducer(state, action) {
  switch (action.type) { // Проверяем тип действия

    case 'INPUT_CHANGE': // Пользователь ввел что-то в поле поиска
      return {
        ...state,                // Копируем всё текущее состояние
        searchQuery: action.payload, // Обновляем строку поиска новым значением
        currentUser: null,            // Сбрасываем текущего пользователя, т.к. запрос изменился
        error: null,                  // Сбрасываем ошибку — начинаем новый поиск
      };

    case 'FETCH_START': // Начинаем загрузку данных с сервера
      return {
        ...state, 
        loading: true,   // Включаем индикатор загрузки
        error: null,     // Очищаем ошибку
      };

    case 'FETCH_SUCCESS': // Успешно получили данные пользователя
      return {
        ...state,
        loading: false,          // Выключаем индикатор загрузки
        currentUser: action.payload, // Сохраняем данные найденного пользователя
        error: null,             // Ошибок нет
      };

    case 'FETCH_ERROR': // Ошибка при поиске пользователя
      return {
        ...state,
        loading: false,   // Выключаем индикатор загрузки
        currentUser: null, // Нет пользователя
        error: 'No user found', // Показываем сообщение об ошибке
      };

    default:
      return state; // Если действие не распознано, возвращаем текущее состояние без изменений
  }
}

const App = () => {
  // Инициализируем useReducer — получаем текущее состояние и функцию для отправки действий
  const [state, dispatch] = useReducer(reducer, initialState);

  // Хук useEffect реагирует на изменение строки поиска (state.searchQuery)
  useEffect(() => {
    // Если строка поиска пустая или состоит из пробелов — не ищем
    if (state.searchQuery.trim() === '') {
      return; // Просто выходим из эффекта
    }

    // Асинхронная функция для запроса пользователя с сервера
    const fetchUser = async () => {
      dispatch({ type: 'FETCH_START' }); // Сигнализируем, что началась загрузка

      try {
        // Отправляем запрос на API с параметром username из строки поиска
        const response = await fetch(
          `https://jsonplaceholder.typicode.com/users?username=${state.searchQuery}`
        );
        const data = await response.json(); // Парсим ответ в JSON

        if (data.length > 0) { 
          // Если массив не пустой — пользователь найден, берем первого (data[0])
          dispatch({ type: 'FETCH_SUCCESS', payload: data[0] });
        } else {
          // Если пользователь не найден — показываем ошибку
          dispatch({ type: 'FETCH_ERROR' });
        }
      } catch {
        // Если ошибка сети или другая ошибка — тоже показываем ошибку
        dispatch({ type: 'FETCH_ERROR' });
      }
    };

    fetchUser(); // Запускаем запрос
  }, [state.searchQuery]); // Запускаем эффект при изменении строки поиска

  return (
    <div className="card">
      <input
        type="search"
        value={state.searchQuery} // Значение инпута берём из состояния
        onChange={(e) =>
          dispatch({ type: 'INPUT_CHANGE', payload: e.target.value }) // При вводе текста отправляем новое действие в редуктор
        }
      />

      {state.loading && <p>Loading...</p>} {/* Если идет загрузка, показываем сообщение */}

      {state.currentUser && ( // Если пользователь найден — показываем его данные
        <div>
          <h3>{state.currentUser.name}</h3>
          <h3>{state.currentUser.username}</h3>
          <h3>{state.currentUser.email}</h3>
        </div>
      )}

      {state.error && <p>{state.error}</p>} {/* Если есть ошибка — показываем её */}
    </div>
  );
};

export default App; // Экспортируем компонент для использования в приложении
