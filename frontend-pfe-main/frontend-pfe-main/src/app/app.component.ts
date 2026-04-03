import { Component, OnInit, OnDestroy } from "@angular/core";
import {
  Router,
  NavigationStart,
  NavigationCancel,
  NavigationEnd,
} from "@angular/router";
import {
  Location,
  LocationStrategy,
  PathLocationStrategy,
} from "@angular/common";
import { filter } from "rxjs/operators";
import { UserService } from "./services/user.service";
import { SidebarService } from "./services/sidebar.service";

declare let $: any;

@Component({
  selector: "app-root",
  templateUrl: "./app.component.html",
  styleUrls: ["./app.component.scss"],
  providers: [
    Location,
    {
      provide: LocationStrategy,
      useClass: PathLocationStrategy,
    },
  ],
})
export class AppComponent implements OnInit, OnDestroy {

  constructor(
    private router: Router,
    private userService: UserService,
    public sidebar: SidebarService
  ) {}

  private routerSubscription: any;
  private profileLoadedForToken: string | null = null;

  public role: any = localStorage.getItem("role");
  public token: any = localStorage.getItem("token");
  public isConnected = false;

  public account: any;

  /* 🔥 PUBLIC ROUTES */
  private readonly publicRoutes = [
    "/auth/signin",
    "/auth/signup",
    "/auth/forgot-password",
    "/auth/verify-otp",
    "/auth/reset-password",
    "/others/error-404",
    "/home",
  ];

  /* 🔥 FINAL FIX قوي */
  isPublicRoute(): boolean {
    const url = (this.router.url || "").split("?")[0];

    return this.publicRoutes.some(route =>
      url === route ||
      url.startsWith(route + "/") ||
      url.startsWith(route + "?")
    );
  }

  /* 🔥 HTML COMPAT */
  isAuthRoute(): boolean {
    return this.isPublicRoute();
  }

  /* 🔥 SYNC AUTH */
  private syncAuthState() {
    this.token = localStorage.getItem("token");
    this.role = localStorage.getItem("role");

    if (!this.token) {
      this.isConnected = false;
      this.account = null;
      this.profileLoadedForToken = null;
      return;
    }

    this.isConnected = true;

    if (this.profileLoadedForToken === this.token) return;

    this.userService.getConnectedUser().subscribe(
      (res: any) => {
        this.account = res?.data || null;

        if (this.account) {
          this.account.password = "";

          if (!this.role && this.account.role) {
            this.role = this.account.role;
            localStorage.setItem("role", this.account.role);
          }
        }

        this.profileLoadedForToken = this.token;
      },
      () => {
        this.account = null;
      }
    );
  }

  ngOnInit() {
    this.syncAuthState();
    this.initRouterEvents();
  }

  /* 🔥 ROUTER EVENTS */
  initRouterEvents() {

    this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        $(".preloader").fadeIn("slow");
      }
    });

    this.routerSubscription = this.router.events
      .pipe(
        filter(
          (event) =>
            event instanceof NavigationEnd ||
            event instanceof NavigationCancel
        )
      )
      .subscribe((event) => {

        $.getScript("assets/js/custom.js");

        $(".preloader").fadeOut("slow");

        this.syncAuthState();

        this.sidebar.close();

        /* 🔥 SECURITY FIX FINAL */
        if (!this.token) {
          const isPublic = this.isPublicRoute();

          if (!isPublic) {
            console.warn("🔒 Redirect → login (protected route)");
            this.router.navigateByUrl("/auth/signin");
            return;
          }
        }

        if (event instanceof NavigationEnd) {
          window.scrollTo(0, 0);
        }
      });
  }

  ngOnDestroy() {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }
}