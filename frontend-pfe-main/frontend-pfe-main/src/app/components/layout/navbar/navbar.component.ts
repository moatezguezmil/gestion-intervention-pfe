import { Component, OnInit } from "@angular/core";
import { User } from "src/app/models/user";
import { UserService } from "src/app/services/user.service";
import { SidebarService } from "src/app/services/sidebar.service"; // 🔥 مهم

@Component({
    selector: "app-navbar",
    templateUrl: "./navbar.component.html",
    styleUrls: ["./navbar.component.scss"],
})
export class NavbarComponent implements OnInit {

    public token: string | null = localStorage.getItem("token");
    public isConnected: boolean = false;

    public account: User | null = null; // 🔥 FIX مهم

    constructor(
        private userService: UserService,
        public sidebar: SidebarService // 🔥 باش يخدم ☰
    ) {}

    ngOnInit(): void {

        if (!this.token) {
            this.isConnected = false;
            return;
        }

        this.isConnected = true;

        this.userService.getConnectedUser().subscribe({
            next: (res: any) => {
                this.account = res?.data || null;
            },
            error: () => {
                this.account = null;
            }
        });
    }

    logout(): void {
        localStorage.removeItem("token");
        localStorage.removeItem("role");
        this.isConnected = false;

        window.location.href = "/auth/signin";
    }
}