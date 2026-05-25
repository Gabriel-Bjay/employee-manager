import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-employee-list',
  imports: [CommonModule],
  templateUrl: './employee-list.html',
  styleUrl: './employee-list.css'
})
export class EmployeeListComponent implements OnInit {
  employees: any[] = [];
  isLoading = true;
  errorMessage = '';

  private apiUrl = 'http://localhost:8000/api/employees';

  constructor(
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadEmployees();
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      if (this.router.url === '/employees') {
        this.loadEmployees();
      }
    });
  }

  loadEmployees() {
    this.isLoading = true;
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (data) => {
        this.employees = data;
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.errorMessage = 'Failed to load';
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  goToCreate() {
    this.router.navigate(['/employees/new']);
  }

  goToEdit(id: number) {
    this.router.navigate(['/employees/edit', id]);
  }

  deleteEmployee(id: number) {
    if (confirm('Delete this employee?')) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => this.loadEmployees(),
        error: () => {
          this.errorMessage = 'Failed to delete';
          this.cdr.detectChanges();
        }
      });
    }
  }
}