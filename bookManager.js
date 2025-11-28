// База данных литературных произведений
const literatureDatabase = [
  { id: 1, title: 'Война и мир', author: 'Лев Толстой', genre: 'Роман', year: 1869 },
  { id: 2, title: 'Преступление и наказание', author: 'Фёдор Достоевский', genre: 'Роман', year: 1866 },
  { id: 3, title: 'Евгений Онегин', author: 'Александр Пушкин', genre: 'Роман в стихах', year: 1833 },
  { id: 4, title: 'Мёртвые души', author: 'Николай Гоголь', genre: 'Поэма', year: 1842 },
  { id: 5, title: 'Отцы и дети', author: 'Иван Тургенев', genre: 'Роман', year: 1862 },
  { id: 6, title: 'Анна Каренина', author: 'Лев Толстой', genre: 'Роман', year: 1877 },
  { id: 7, title: 'Мастер и Маргарита', author: 'Михаил Булгаков', genre: 'Роман', year: 1967 },
  { id: 8, title: 'Тихий Дон', author: 'Михаил Шолохов', genre: 'Роман-эпопея', year: 1940 }
];
 
export class BookManager {
  constructor() {
    this.books = [...literatureDatabase];
    this.favorites = [];
    this.ratings = new Map();
  }
 

  searchByTitle(title) {
    if (!title || typeof title !== 'string') {
      throw new Error('Название должно быть непустой строкой');
    }
 
    const searchTerm = title.toLowerCase().trim();
    return this.books.filter(book => 
      book.title.toLowerCase().includes(searchTerm)
    );
  }

  searchByAuthor(author) {
    if (!author || typeof author !== 'string') {
      throw new Error('Имя автора должно быть непустой строкой');
    }
 
    const searchTerm = author.toLowerCase().trim();
    return this.books.filter(book => 
      book.author.toLowerCase().includes(searchTerm)
    );
  }
 

  addToFavorites(bookId) {
    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new Error('ID книги должен быть положительным числом');
    }
 
    const book = this.books.find(b => b.id === bookId);
    if (!book) {
      throw new Error('Книга с указанным ID не найдена');
    }
 
    const alreadyInFavorites = this.favorites.some(fav => fav.id === bookId);
    if (alreadyInFavorites) {
      throw new Error('Книга уже в избранном');
    }
 
    this.favorites.push({ ...book });
    return true;
  }

  removeFromFavorites(bookId) {
    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new Error('ID книги должен быть положительным числом');
    }
 
    const initialLength = this.favorites.length;
    this.favorites = this.favorites.filter(book => book.id !== bookId);
    if (this.favorites.length === initialLength) {
      throw new Error('Книга не найдена в избранном');
    }
 
    return true;
  }

  getFavorites() {
    return [...this.favorites];
  }
 

  rateBook(bookId, rating) {
    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new Error('ID книги должен быть положительным числом');
    }
 
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error('Оценка должна быть целым числом от 1 до 5');
    }
 
    const book = this.books.find(b => b.id === bookId);
    if (!book) {
      throw new Error('Книга с указанным ID не найдена');
    }
 
    this.ratings.set(bookId, rating);
    return true;
  }
 

  getBookRating(bookId) {
    if (!Number.isInteger(bookId) || bookId <= 0) {
      throw new Error('ID книги должен быть положительным числом');
    }
 
    return this.ratings.get(bookId) || null;
  }
 

  getAuthorAverageRating(author) {
    if (!author || typeof author !== 'string') {
      throw new Error('Имя автора должно быть непустой строкой');
    }
 
    const authorBooks = this.books.filter(book => 
      book.author.toLowerCase() === author.toLowerCase()
    );
 
    if (authorBooks.length === 0) {
      throw new Error('Книги автора не найдены');
    }
 
    const ratings = authorBooks
      .map(book => this.ratings.get(book.id))
      .filter(rating => rating !== undefined);
 
    if (ratings.length === 0) {
      return null;
    }
 
    const sum = ratings.reduce((total, rating) => total + rating, 0);
    return Math.round((sum / ratings.length) * 10) / 10;
  }

  getAllBooks() {
    return [...this.books];
  }
 

  getStats() {
    const totalBooks = this.books.length;
    const totalFavorites = this.favorites.length;
    const ratedBooks = this.ratings.size;
    const averageRating = ratedBooks > 0 
      ? Array.from(this.ratings.values()).reduce((sum, rating) => sum + rating, 0) / ratedBooks
      : 0;
 
    return {
      totalBooks,
      totalFavorites,
      ratedBooks,
      averageRating: Math.round(averageRating * 10) / 10
    };
  }
}

export function formatBookInfo(book) {
  return `${book.title} - ${book.author} (${book.year})`;
}
 
export function validateBookData(bookData) {
  const { title, author, genre, year } = bookData;
  if (!title || !author || !genre) {
    throw new Error('Все поля (title, author, genre) обязательны');
  }
  if (!Number.isInteger(year) || year < 1000 || year > new Date().getFullYear()) {
    throw new Error('Год должен быть корректным числом');
  }
  return true;
}