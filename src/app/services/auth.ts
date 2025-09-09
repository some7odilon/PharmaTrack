import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import User from '../models/user';
import AuthResponse from '../models/auth-response';
import { BehaviorSubject, catchError, map, Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { error } from 'console';
import { isPlatformBrowser } from '@angular/common';

const API_URL = 'http://localhost:3000';

@Injectable({
  providedIn: 'root'
})

export class AuthService {

  private usersUrl = `${API_URL}/users`;
  private currentUserSubject = new BehaviorSubject<User | null>(null)
  public currentUser$ = this.currentUserSubject.asObservable();

    constructor(private http: HttpClient, @Inject(PLATFORM_ID) private platformId:any) {

      const storage = this.getLocalStorage()
      if(storage) {
        const existeUser = localStorage.getItem('currentUser');
        if(existeUser) {
          this.currentUserSubject.next(JSON.parse(existeUser))

        }
      }
    }

    private getLocalStorage(): Storage | null {
      if (isPlatformBrowser(this.platformId)) {
        return localStorage;
      }
      return null;
    }

    Connexion(username: string, password: string): Observable<AuthResponse | null> {

      const url = `${this.usersUrl}?username=${username}&password=${password}`;

      return this.http.get<User[]>(url).pipe(
        map(users => {
          if(users && users.length > 0) {
            const user = users[0]

            const authresponse: AuthResponse = {
              user: user,
              token:user.token
            };

            localStorage.setItem('currentUser', JSON.stringify(user))
            localStorage.setItem('token', user.token);

            return authresponse;
          } else {
            throw new Error('Identifiant Incorrects')

          }
        }),

        catchError(error => {
          console.error('Login error', error);
          return of(null);
        })
      )
    
      
    }


    Deconnexion(): void {
      localStorage.removeItem('currentUser');
      localStorage.removeItem('token')
      this.currentUserSubject.next(null)
    }


    isLoggedIn(): boolean {
      return this.currentUserSubject.value !== null
    }


    isAdmin(): boolean {
      return this.currentUserSubject.value?.role === 'admin'
    }

    getToken(): string | null {
      return localStorage.getItem('token')
    }

  
}
