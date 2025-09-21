import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface Book {
  id: string;
  title: string;
  author: string;
  categories: any[];
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private baseUrl = 'https://localhost:7280/api/Books';

  constructor(private http: HttpClient) {}

  async getBooksAsync(): Promise<Book[]> {
    return firstValueFrom(this.http.get<Book[]>(`${this.baseUrl}/with-categories`));
  }

  async createBookAsync(book: Book): Promise<Book> {
    return firstValueFrom(this.http.post<Book>(this.baseUrl, book));
  }

  async updateBookAsync(id: string, book: Book): Promise<Book> {
    return firstValueFrom(this.http.put<Book>(`${this.baseUrl}/${id}`, book));
  }

  async deleteBookAsync(id: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.baseUrl}/${id}`));
  }

  async getBookByIdAsync(id: string): Promise<Book> {
    const response = await fetch(`${this.baseUrl}/${id}`);
    if (!response.ok) throw new Error('Failed to fetch book');
    return await response.json();
  }

}
