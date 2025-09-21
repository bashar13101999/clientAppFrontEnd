import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { LibraryComponent } from './library-component/library-component';


@Component({
  selector: 'app-root',
  standalone: true,            // AppComponent is standalone
  imports: [LibraryComponent], // <-- import LibraryComponent here
  template: `<app-library-component></app-library-component>`,
})

export class App {
  protected readonly title = signal('ClientApp');
}
