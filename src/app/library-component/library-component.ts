import { ChangeDetectorRef, Component } from '@angular/core';
import { ApiService, Book } from '../services/api';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AgGridAngular } from 'ag-grid-angular';
import { ColDef, GridApi } from 'ag-grid-community';

@Component({
  selector: 'app-library-component',
  standalone: true,
  imports: [CommonModule, FormsModule, AgGridAngular],
  templateUrl: './library-component.html',
  styleUrls: ['./library-component.css']
})
export class LibraryComponent {
  books: Book[] = [];
  selectedBook: Book | null = null;

  formBook: Book = { id: '', title: '', author: '', categories: [] };

  private gridApi!: GridApi;

  columnDefs: ColDef[] = [
    { field: 'title', headerName: 'Title', sortable: true, filter: true },
    { field: 'author', headerName: 'Author', sortable: true, filter: true },
    {
      field: 'categories',
      headerName: 'Categories',
      valueGetter: (params) => {
        if (!params.data.categories || params.data.categories.length === 0) return '';
        return params.data.categories.map((c: any) => c.name).join(' / ');
      }
    },
    {
      headerName: 'Actions',
      cellRenderer: () => `
        <button class="btn-edit">Edit</button>
        <button class="btn-delete">Delete</button>
      `,
      onCellClicked: (params: any) => {
        if (params.event.target.classList.contains('btn-delete')) {
          this.deleteBook(params.data.id, params.data);
        } else if (params.event.target.classList.contains('btn-edit')) {
          this.editBook(params.data.id);
        }
      }
    }
  ];


  constructor(private apiService: ApiService, private cdr: ChangeDetectorRef) {}

  async ngOnInit() {
    await this.loadBooks();
  }

  onGridReady(params: any) {
    this.gridApi = params.api;
  }

  // Load all books
  async loadBooks() {
    try {
      this.books = await this.apiService.getBooksAsync();
      this.cdr.detectChanges();
    } catch (err) {
      console.error('Error fetching books', err);
    }
  }

  prepareAddBook() {
    this.selectedBook = null;
    this.formBook = { id: '', title: '', author: '', categories: [] };
  }

  // Add new book
  async addBook() {
    if (!this.formBook.title || !this.formBook.author) return;

    try {
      const book = await this.apiService.createBookAsync(this.formBook);
      this.books.push(book);

      // Update AG Grid
      if (this.gridApi) {
        this.gridApi.applyTransaction({ add: [book] });
      }

      this.prepareAddBook();
      this.cdr.detectChanges();
    } catch (err) {
      console.error('Error creating book', err);
    }
  }

  // Edit a book → fetch by ID and populate form
  async editBook(id: string) {
    try {
      const fetched = await this.apiService.getBookByIdAsync(id);
      this.selectedBook = { ...fetched };
      this.formBook = { ...fetched }; // populate form
      this.cdr.detectChanges();
    } catch (err) {
      console.error('Error fetching book by id', err);
    }
  }

  // Update a book
async updateBook() {
  if (!this.selectedBook) return;

  try {
    const updated = await this.apiService.updateBookAsync(
      this.selectedBook.id,
      this.formBook
    );

    this.prepareAddBook();

    await this.loadBooks();

    if (this.gridApi) {
      this.gridApi.refreshCells(); // refresh visible cells
    }

    this.cdr.detectChanges();
  } catch (err) {
    console.error('Error updating book', err);
  }
}


  // Delete a book
  async deleteBook(id: string, bookToRemove?: Book) {
    if (!confirm('Are you sure you want to delete this book?')) return;

    try {
      await this.apiService.deleteBookAsync(id);
      this.books = this.books.filter(b => b.id !== id);

      // Update AG Grid
      if (this.gridApi && bookToRemove) {
        this.gridApi.applyTransaction({ remove: [bookToRemove] });
      }

      this.cdr.detectChanges();
    } catch (err) {
      console.error('Error deleting book', err);
    }
  }
}
