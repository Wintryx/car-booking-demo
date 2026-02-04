import {ChangeDetectionStrategy, Component} from "@angular/core";
import {RouterOutlet} from "@angular/router";

import {FooterComponent, HeaderComponent} from "./presentation";

@Component({
  selector: "app-root",
  imports: [RouterOutlet, HeaderComponent, FooterComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {
}
