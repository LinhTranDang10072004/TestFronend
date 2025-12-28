import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  Transaction,
  DepositRequest,
  DepositResponse,
  TransactionsResponse,
  BalanceResponse,
  TransactionType
} from '../models/transaction.model';

@Injectable({
  providedIn: 'root'
})
export class TransactionsService {
  constructor(private api: ApiService) {}

  deposit(data: DepositRequest): Observable<DepositResponse> {
    return this.api.post<DepositResponse>('/transactions/deposit', data);
  }

  getTransactions(
    page: number = 1,
    pageSize: number = 20,
    type?: TransactionType
  ): Observable<TransactionsResponse> {
    const params: any = { page, pageSize };
    if (type) {
      params.type = type;
    }
    return this.api.get<TransactionsResponse>('/transactions', params);
  }

  getBalance(): Observable<BalanceResponse> {
    return this.api.get<BalanceResponse>('/transactions/balance');
  }
}

