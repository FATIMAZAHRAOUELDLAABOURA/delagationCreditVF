import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatSort } from '@angular/material/sort';
import { MatTableDataSource } from '@angular/material/table';
import { TranslateService } from '@ngx-translate/core';

import { UserService } from 'src/app/services/user.service';
import { RegisterComponent } from '../register/register.component';
import { ConfirmationDialogComponent } from '../confirmation-dialog/confirmation-dialog.component';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-user-list',
  templateUrl: './user-list.component.html',
  styleUrls: ['./user-list.component.css']
})
export class UserListComponent implements OnInit {

  searchForm!: FormGroup;
  searchText = '';
  displayedColumns: string[] = ['id', 'email', 'role','region','province', 'actions'];
  dataSource = new MatTableDataSource<any>();

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private dialog: MatDialog,
    private userService: UserService,
    private fb: FormBuilder,
    private toastr: ToastrService,
    private snackBar: MatSnackBar,
    private translate: TranslateService
  ) {
    this.searchForm = this.fb.group({
      searchText: '',
    });

    this.searchForm.get('searchText')?.valueChanges.subscribe((searchText) => {
      this.searchText = searchText;
      this.applyFilter(searchText);
    });
  }

  ngOnInit(): void {
    this.fetchUsers();
  }

  fetchUsers(): void {
    this.userService.getUsers().subscribe(data => {
      this.dataSource.data = data;
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;
    });
  }

  openDialog(): void {
    const dialogRef = this.dialog.open(RegisterComponent, {
      width: '800px'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.fetchUsers();
      }
    });
  }

  openEditform(user: any): void {
    const dialogRef = this.dialog.open(RegisterComponent, {
      width: '800px',
      data: user

    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'refresh') {
        this.fetchUsers();
      }
    });
  }

  applyFilter(filterValue: string | Event): void {
    const value = typeof filterValue === 'string'
      ? filterValue
      : (filterValue.target as HTMLInputElement).value;

    this.dataSource.filter = value.trim().toLowerCase();
  }

  openConfirmationDialog(id: number): void {
    const dialogRef = this.dialog.open(ConfirmationDialogComponent, {
      width: '400px',
      autoFocus: true,
      data: { itemId: id }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result === 'confirm') {
        this.userService.deleteUser(id).subscribe({
          next: () => {
            this.toastr.success(this.translate.instant("messages.bienSupprimer"));
            this.fetchUsers();
          },
          error: (err) => {
            console.error(err);
            this.snackBar.open(
              this.translate.instant('messages.erreur_suppression'),
              '',
              { duration: 3000 }
            );
          }
        });
      }
    });
  }
}
