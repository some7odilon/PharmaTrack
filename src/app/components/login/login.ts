import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-login',
  imports:[CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './login.html', 
  styleUrls: ['./login.css']   
})
export class Login implements OnInit {
  loginForm: FormGroup;
  isLoading = false;
  errorMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.formBuilder.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {
    // Si l'utilisateur est déjà connecté, rediriger vers le dashboard
    if (this.authService.isLoggedIn()) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    // Réinitialiser le message d'erreur
    this.errorMessage = '';
    
    // Marquer tous les champs comme touchés pour afficher les erreurs de validation
    this.markFormGroupTouched(this.loginForm);
    
    // Si le formulaire est valide, procéder à la connexion
    if (this.loginForm.valid) {
      this.isLoading = true;
      
      const { username, password } = this.loginForm.value;
      
      // Utilisation de la méthode login() au lieu de Connexion()
      this.authService.Connexion(username, password).subscribe({
        next: (response) => {
          this.isLoading = false;
          if (response) {
            // Connexion réussie, redirection vers le dashboard
            this.router.navigate(['/dashboard']);
          } else {
            this.errorMessage = 'Identifiants incorrects';
          }
        },
        error: (error) => {
          this.isLoading = false;
          this.errorMessage = 'Une erreur est survenue lors de la connexion';
          console.error('Login error:', error);
        }
      });
    }
  }

  // Marquer tous les champs du formulaire comme touchés pour afficher les erreurs
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach(control => {
      control.markAsTouched();
      
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }
}