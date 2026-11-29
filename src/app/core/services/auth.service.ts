import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/textilclear.models';

const STORAGE_KEY = 'textilclear_session_v2';
export const API_URL = 'https://textilclear-backend.onrender.com/api';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly sessionSignal = signal<AuthResponse | null>(this.loadStoredSession());

  readonly currentUser = computed(() => this.sessionSignal());
  readonly isAuthenticated = computed(() => !!this.sessionSignal()?.token);
  readonly role = computed(() => this.sessionSignal()?.rol ?? null);
  readonly userId = computed(() => this.sessionSignal()?.idUsuario ?? null);

  get token(): string | null {
    return this.sessionSignal()?.token ?? null;
  }

  login(payload: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/login`, payload).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  register(payload: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${API_URL}/auth/register`, payload).pipe(
      tap((res) => this.saveSession(res))
    );
  }

  refreshProfile(): Observable<AuthResponse> {
    return this.http.get<AuthResponse>(`${API_URL}/auth/me`).pipe(
      tap((profile) => {
        const current = this.sessionSignal();
        if (current) {
          this.saveSession({ ...current, ...profile, token: current.token });
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.sessionSignal.set(null);
    this.router.navigate(['/auth/login']);
  }

  private saveSession(session: AuthResponse): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.sessionSignal.set(session);
  }

  private loadStoredSession(): AuthResponse | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AuthResponse) : null;
    } catch {
      return null;
    }
  }
}
