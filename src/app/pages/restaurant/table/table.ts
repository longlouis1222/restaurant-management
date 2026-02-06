import { Component, OnInit } from '@angular/core';
import { SharedModule } from '../../../shared/shared.module';
import { Router } from '@angular/router';

type TableStatus = 'empty' | 'occupied' | 'reserved';

interface TableItem {
  id: number;
  name: string;
  status: TableStatus;
  customer?: string;
  total?: number;
}

@Component({
  selector: 'app-table',
  imports: [SharedModule],
  templateUrl: './table.html',
  styleUrl: './table.scss',
})
export class TablePage implements OnInit {
  listOfTables: TableItem[] = [];
  filteredTables: TableItem[] = [];

  filter: 'all' | TableStatus = 'all';

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.initTables();
    this.applyFilter();
  }

  initTables(): void {
    const items: TableItem[] = [];
    for (let i = 1; i <= 15; i++) {
      const status: TableStatus = i % 3 === 0 ? 'reserved' : i % 2 === 0 ? 'occupied' : 'empty';
      items.push({
        id: i,
        name: `Bàn ${i}`,
        status,
        customer: status === 'empty' ? undefined : `Khách ${i}`,
        total: status === 'empty' ? undefined : Math.floor(Math.random() * 500000) + 50000,
      });
    }
    this.listOfTables = items;
  }

  applyFilter(): void {
    if (this.filter === 'all') {
      this.filteredTables = this.listOfTables;
    } else {
      this.filteredTables = this.listOfTables.filter((t) => t.status === this.filter);
    }
  }

  onFilterChange(value: 'all' | TableStatus): void {
    this.filter = value;
    this.applyFilter();
  }

  viewTableDetail(id: number): void {
    // Logic to navigate to the table detail page
    // This could use Angular's Router service to navigate
    this.router.navigate(['/restaurant/table/list', id]);
  }
}
