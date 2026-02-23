import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { NavComponent } from '../nav/nav.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule,InputTextModule,RouterModule,NavComponent,RouterOutlet,],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  inputvalue: string = "";
  constructor(private router:Router){}

  logout(){
    localStorage.removeItem('token');
    localStorage.removeItem('user')
    this.router.navigate(['/login'])

  }
  
}
