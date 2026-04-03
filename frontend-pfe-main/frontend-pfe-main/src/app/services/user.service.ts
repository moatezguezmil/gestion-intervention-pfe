import { HttpClient, HttpHeaders } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { environment } from "src/environments/environment";

@Injectable({
  providedIn: "root",
})
export class UserService {

  // 🔥 API (web + mobile)
  public base_Url = environment.apiUrl;

  public isConnected: boolean = false;

  constructor(private http: HttpClient) {}

  // ================= HEADERS =================
  private authHeaders() {
    const token = localStorage.getItem("token");

    if (token) {
      this.isConnected = true;
    }

    return new HttpHeaders({
      "x-auth-token": token ? token : "",
    });
  }

  // ================= AUTH =================

  public login(email: string, password: string) {
    return this.http.post(`${this.base_Url}/users/login`, {
      email,
      password,
    });
  }

  public loginSecure(payload: { email: string; password: string }) {
    return this.http.post(`${this.base_Url}/auth/login-secure`, payload);
  }

  public verifyLoginOtp(payload: { email: string; otp: string }) {
    return this.http.post(`${this.base_Url}/auth/challenge/verify`, payload);
  }

  // ================= PASSWORD RESET =================

  public forgotPassword(email: string) {
    return this.http.post(`${this.base_Url}/users/forgot-password/request`, {
      email,
    });
  }

  public verifyForgotPasswordOtp(email: string, otp: string) {
    return this.http.post(`${this.base_Url}/users/forgot-password/verify`, {
      email,
      otp,
    });
  }

  public resendForgotPasswordOtp(email: string) {
    return this.http.post(`${this.base_Url}/users/forgot-password/resend`, {
      email,
    });
  }

  public resetPasswordWithOtp(
    email: string,
    resetToken: string,
    newPassword: string,
    confirmPassword: string
  ) {
    return this.http.post(`${this.base_Url}/users/forgot-password/reset`, {
      email,
      resetToken,
      newPassword,
      confirmPassword,
    });
  }

  // ================= USER =================

  public getConnectedUser() {
    return this.http.get(`${this.base_Url}/users/me`, {
      headers: this.authHeaders(),
    });
  }

  public getAllUsers() {
    return this.http.get(`${this.base_Url}/users`, {
      headers: this.authHeaders(),
    });
  }

  public getUserById(id: string) {
    return this.http.get(`${this.base_Url}/users/get/${id}`, {
      headers: this.authHeaders(),
    });
  }

  public createUser(account: any) {
    return this.http.post(`${this.base_Url}/users/createuser`, account, {
      headers: this.authHeaders(),
    });
  }

  public updateUser(id: string, account: any) {
    return this.http.put(`${this.base_Url}/users/update/${id}`, account, {
      headers: this.authHeaders(),
    });
  }

  public deleteUser(id: string) {
    return this.http.delete(`${this.base_Url}/users/delete/${id}`, {
      headers: this.authHeaders(),
    });
  }

  // ================= FOURNISSEURS =================

  public createFournisseur(account: any) {
    return this.http.post(`${this.base_Url}/users/createFournisseur`, account, {
      headers: this.authHeaders(),
    });
  }

  public getAllFournisseurs() {
    return this.http.get(`${this.base_Url}/users/getAllFournisseurs`, {
      headers: this.authHeaders(),
    });
  }

  public getFournisseurById(id: string) {
    return this.http.get(`${this.base_Url}/users/getFournisseur/${id}`, {
      headers: this.authHeaders(),
    });
  }

  public updateFournisseur(id: string, fournisseur: any) {
    return this.http.put(
      `${this.base_Url}/users/updateFournisseur/${id}`,
      fournisseur,
      { headers: this.authHeaders() }
    );
  }

  public deleteFournisseur(id: string) {
    return this.http.delete(
      `${this.base_Url}/users/deleteFournisseur/${id}`,
      { headers: this.authHeaders() }
    );
  }
}