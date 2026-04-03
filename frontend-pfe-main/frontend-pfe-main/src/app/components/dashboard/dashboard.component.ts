import { Component, OnInit } from "@angular/core";
import { User } from "src/app/models/user";
import { InterventionService } from "src/app/services/intervention.service";
import { UserService } from "src/app/services/user.service";
import { SidebarService } from "src/app/services/sidebar.service"; // 🔥 مهم

@Component({
  selector: "app-dashboard",
  templateUrl: "./dashboard.component.html",
  styleUrls: ["./dashboard.component.scss"],
})
export class DashboardComponent implements OnInit {

  /* ================= STATS ================= */
  public totalInfo = 0;
  public totalMeca = 0;
  public totalElec = 0;
  public totalPlom = 0;
  public total = 0;
  public totalByMonth = 0;

  public dataElec: number[] = Array(12).fill(0);
  public dataMeca: number[] = Array(12).fill(0);
  public dataInfo: number[] = Array(12).fill(0);
  public dataPlom: number[] = Array(12).fill(0);

  public token: string | null = localStorage.getItem("token");
  public isConnected = false;

  public account!: User;

  constructor(
    private userService: UserService,
    private interService: InterventionService,
    public sidebar: SidebarService // 🔥 الحل الصحيح
  ) {}

  ngOnInit(): void {
    this.initUser();
    this.loadDashboard();
  }

  /* ================= USER ================= */
  private initUser() {
    if (!this.token) return;

    this.isConnected = true;

    this.userService.getConnectedUser().subscribe({
      next: (res: any) => {
        this.account = res?.data;
      },
      error: () => {
        console.log("Error loading user");
      }
    });
  }

  /* ================= DASHBOARD ================= */
  private loadDashboard() {
    this.interService.getAllInterventions().subscribe({
      next: (res: any[]) => {
        this.resetDashboardStats();
        this.total = res.length;

        const currentMonth = new Date().getMonth();

        res.forEach((inter) => {
          const month = new Date(inter.createdAt).getMonth();
          const type = this.getType(inter?.name);

          switch (type) {
            case "INFO":
              this.totalInfo++;
              this.dataInfo[month]++;
              break;

            case "MECA":
              this.totalMeca++;
              this.dataMeca[month]++;
              break;

            case "ELEC":
              this.totalElec++;
              this.dataElec[month]++;
              break;

            case "PLOM":
              this.totalPlom++;
              this.dataPlom[month]++;
              break;
          }

          if (month === currentMonth) {
            this.totalByMonth++;
          }
        });
      },
      error: () => {
        console.log("Error loading interventions");
      }
    });
  }

  /* ================= RESET ================= */
  private resetDashboardStats() {
    this.totalInfo = 0;
    this.totalMeca = 0;
    this.totalElec = 0;
    this.totalPlom = 0;
    this.total = 0;
    this.totalByMonth = 0;

    this.dataElec = Array(12).fill(0);
    this.dataMeca = Array(12).fill(0);
    this.dataInfo = Array(12).fill(0);
    this.dataPlom = Array(12).fill(0);
  }

  /* ================= TYPE ================= */
  private getType(name: string): "INFO" | "MECA" | "ELEC" | "PLOM" | null {
    const value = (name || "").toLowerCase();

    if (value.includes("info")) return "INFO";
    if (value.includes("meca")) return "MECA";
    if (value.includes("elec")) return "ELEC";
    if (value.includes("plom") || value.includes("chaud") || value.includes("froid")) return "PLOM";

    return null;
  }
}