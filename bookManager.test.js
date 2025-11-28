import { BookManager, formatBookInfo, validateBookData } from './bookManager.js';
 
describe('BookManager - Литературное приложение', () => {
  let bookManager;
 
  beforeEach(() => {
    bookManager = new BookManager();
  });
 
  describe('Поиск книг', () => {
    test('находит книгу по точному названию', () => {
      const results = bookManager.searchByTitle('Война и мир');
      expect(results).toHaveLength(1);
      expect(results[0].title).toBe('Война и мир');
      expect(results[0].author).toBe('Лев Толстой');
    });
 
    test('находит книгу по части названия', () => {
      const results = bookManager.searchByTitle('война');
      expect(results.length).toBeGreaterThan(0);
      expect(results[0].title).toContain('Война');
    });
 
    test('находит книги Толстого', () => {
      const results = bookManager.searchByAuthor('Толстой');
      expect(results).toHaveLength(2);
      expect(results.some(book => book.title === 'Война и мир')).toBe(true);
      expect(results.some(book => book.title === 'Анна Каренина')).toBe(true);
    });
 
    test('кидает ошибку при пустом названии', () => {
      expect(() => bookManager.searchByTitle('')).toThrow('Название должно быть непустой строкой');
      expect(() => bookManager.searchByTitle(null)).toThrow('Название должно быть непустой строкой');
    });
  });
 
  describe('Избранное', () => {
    test('добавляет книгу в избранное', () => {
      const result = bookManager.addToFavorites(1);
      expect(result).toBe(true);
      const favorites = bookManager.getFavorites();
      expect(favorites).toHaveLength(1);
      expect(favorites[0].title).toBe('Война и мир');
    });
 
    test('не позволяет добавить одну книгу дважды в избранное', () => {
      bookManager.addToFavorites(1);
      expect(() => bookManager.addToFavorites(1)).toThrow('Книга уже в избранном');
    });
 
    test('удаляет книгу из избранного', () => {
      bookManager.addToFavorites(1);
      bookManager.addToFavorites(2);
      const result = bookManager.removeFromFavorites(1);
      expect(result).toBe(true);
      const favorites = bookManager.getFavorites();
      expect(favorites).toHaveLength(1);
      expect(favorites[0].id).toBe(2);
    });
 
    test('кидает ошибку при удалении несуществующей книги из избранного', () => {
      expect(() => bookManager.removeFromFavorites(999)).toThrow('Книга не найдена в избранном');
    });
  });
 
  describe('Оценки книг', () => {
    test('ставит оценку книге', () => {
      const result = bookManager.rateBook(1, 5);
      expect(result).toBe(true);
      const rating = bookManager.getBookRating(1);
      expect(rating).toBe(5);
    });
 
    test('обновляет оценку книги', () => {
      bookManager.rateBook(1, 3);
      bookManager.rateBook(1, 5);
      const rating = bookManager.getBookRating(1);
      expect(rating).toBe(5);
    });
 
    test('кидает ошибку при некорректной оценке', () => {
      expect(() => bookManager.rateBook(1, 0)).toThrow('Оценка должна быть целым числом от 1 до 5');
      expect(() => bookManager.rateBook(1, 6)).toThrow('Оценка должна быть целым числом от 1 до 5');
      expect(() => bookManager.rateBook(1, 3.5)).toThrow('Оценка должна быть целым числом от 1 до 5');
    });
 
    test('возвращает null для книги без оценки', () => {
      const rating = bookManager.getBookRating(1);
      expect(rating).toBeNull();
    });
  });
 
  describe('Интеграционный тест: полный сценарий работы', () => {
    test('полный цикл: поиск -> избранное -> оценка -> удаление', () => {

      const searchResults = bookManager.searchByTitle('Преступление');
      expect(searchResults).toHaveLength(1);
      const book = searchResults[0];
      expect(book.title).toBe('Преступление и наказание');
      expect(book.author).toBe('Фёдор Достоевский');
 

      bookManager.addToFavorites(book.id);
      let favorites = bookManager.getFavorites();
      expect(favorites).toHaveLength(1);
      expect(favorites[0].title).toBe('Преступление и наказание');
 

      bookManager.rateBook(book.id, 5);
      const rating = bookManager.getBookRating(book.id);
      expect(rating).toBe(5);
 

      const annaKarenina = bookManager.searchByTitle('Анна Каренина')[0];
      bookManager.addToFavorites(annaKarenina.id);
      bookManager.rateBook(annaKarenina.id, 4);

      favorites = bookManager.getFavorites();
      expect(favorites).toHaveLength(2);
 
 
      bookManager.removeFromFavorites(book.id);
      favorites = bookManager.getFavorites();
      expect(favorites).toHaveLength(1);
      expect(favorites[0].title).toBe('Анна Каренина');
 

      const savedRating = bookManager.getBookRating(book.id);
      expect(savedRating).toBe(5);
    });
  });
 
  describe('Дополнительные функции', () => {
    test('рассчитывает среднюю оценку автора', () => {
      bookManager.rateBook(1, 5); 
      bookManager.rateBook(6, 4); 
      const avgRating = bookManager.getAuthorAverageRating('Лев Толстой');
      expect(avgRating).toBe(4.5);
    });
 
    test('возвращает статистику', () => {
      bookManager.addToFavorites(1);
      bookManager.addToFavorites(2);
      bookManager.rateBook(1, 5);
      bookManager.rateBook(2, 4);
      const stats = bookManager.getStats();
      expect(stats.totalBooks).toBe(8);
      expect(stats.totalFavorites).toBe(2);
      expect(stats.ratedBooks).toBe(2);
      expect(stats.averageRating).toBe(4.5);
    });
  });
 
  describe('Вспомогательные функции', () => {
    test('форматирует информацию о книге', () => {
      const book = { title: 'Война и мир', author: 'Лев Толстой', year: 1869 };
      const formatted = formatBookInfo(book);
      expect(formatted).toBe('Война и мир - Лев Толстой (1869)');
    });
 
    test('валидирует данные книги', () => {
      const validBook = { title: 'Новая книга', author: 'Автор', genre: 'Роман', year: 2023 };
      expect(() => validateBookData(validBook)).not.toThrow();
      const invalidBook = { title: '', author: 'Автор', genre: 'Роман', year: 2023 };
      expect(() => validateBookData(invalidBook)).toThrow('Все поля (title, author, genre) обязательны');
    });
  });
 
  describe('Граничные случаи', () => {
    test('обрабатывает поиск несуществующей книги', () => {
      const results = bookManager.searchByTitle('Несуществующая книга');
      expect(results).toHaveLength(0);
    });
 
    test('кидает ошибку при некорректном ID', () => {
      expect(() => bookManager.addToFavorites(-1)).toThrow('ID книги должен быть положительным числом');
      expect(() => bookManager.addToFavorites(0)).toThrow('ID книги должен быть положительным числом');
      expect(() => bookManager.addToFavorites(3.14)).toThrow('ID книги должен быть положительным числом');
    });
 
    test('кидает ошибку при добавлении несуществующей книги в избранное', () => {
      expect(() => bookManager.addToFavorites(999)).toThrow('Книга с указанным ID не найдена');
    });
  });
});