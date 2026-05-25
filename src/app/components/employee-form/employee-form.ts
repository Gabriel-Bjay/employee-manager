import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-employee-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './employee-form.html',
  styleUrl: './employee-form.css'
})
export class EmployeeFormComponent implements OnInit {
  form: FormGroup;
  isEditMode = false;
  employeeId: number | null = null;
  isLoading = false;
  errorMessage = '';

  private apiUrl = 'http://localhost:8000/api/employees';

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.form = this.fb.group({
      name:       ['', Validators.required],
      role:       ['', Validators.required],
      department: ['', Validators.required],
      email:      ['', [Validators.required, Validators.email]],
      salary:     ['', [Validators.required, Validators.min(0)]]
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.params['id'];
    if (id) {
      this.employeeId = Number(id);
      this.isEditMode = true;
      this.http.get<any>(`${this.apiUrl}/${this.employeeId}`).subscribe({
        next: (emp) => this.form.patchValue(emp),
        error: () => this.errorMessage = 'Failed to load employee'
      });
    }
  }

  submit() {
    if (this.form.invalid) return;
    this.isLoading = true;

    const action = this.isEditMode
      ? this.http.put<any>(`${this.apiUrl}/${this.employeeId}`, this.form.value)
      : this.http.post<any>(this.apiUrl, this.form.value);

    action.subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/employees']);
      },
      error: () => {
        this.errorMessage = 'Failed to save employee';
        this.isLoading = false;
      }
    });
  }

  cancel() {
    this.router.navigate(['/employees']);
  }
}