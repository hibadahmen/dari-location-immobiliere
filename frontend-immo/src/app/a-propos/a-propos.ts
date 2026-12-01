import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../service/auth-service';

@Component({
  selector: 'app-a-propos',
  imports: [RouterLink],
  templateUrl: './a-propos.html',
})
export class APropos {
  constructor(public auth: AuthService) {}
}
