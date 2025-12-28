import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from './api.service';
import {
  Wallet,
  TopupRequest,
  TopupResponse,
  QRCodeResponse,
  PaymentAccountResponse,
  TransactionsResponse,
  ConfirmTransactionRequest,
  ConfirmTransactionResponse
} from '../models/wallet.model';

@Injectable({
  providedIn: 'root'
})
export class WalletService {
  constructor(private api: ApiService) {}

  // GET /api/wallet - Lấy thông tin wallet
  getWallet(): Observable<Wallet> {
    return this.api.get<Wallet>('/wallet');
  }

  // GET /api/payment/qr - Lấy QR code
  getQRCode(amount: number, content?: string, bank: string = 'mb'): Observable<QRCodeResponse> {
    const params: any = { amount, bank };
    if (content) {
      params.content = content;
    }
    return this.api.get<QRCodeResponse>('/payment/qr', params);
  }

  // GET /api/payment/account - Lấy thông tin tài khoản thanh toán
  getPaymentAccount(): Observable<PaymentAccountResponse> {
    return this.api.get<PaymentAccountResponse>('/payment/account');
  }

  // POST /api/wallet/topup - Tạo transaction nạp tiền
  topup(request: TopupRequest): Observable<TopupResponse> {
    return this.api.post<TopupResponse>('/wallet/topup', request);
  }

  // GET /api/wallet/transactions - Lấy lịch sử transactions
  getTransactions(params?: {
    page?: number;
    pageSize?: number;
    type?: 'Deposit' | 'Withdraw' | 'Order' | 'Refund';
    status?: 'Pending' | 'Completed' | 'Failed';
  }): Observable<TransactionsResponse> {
    return this.api.get<TransactionsResponse>('/wallet/transactions', params);
  }

  // PUT /api/wallet/transactions/{id}/confirm - Admin xác nhận transaction
  confirmTransaction(id: number, request: ConfirmTransactionRequest): Observable<ConfirmTransactionResponse> {
    return this.api.put<ConfirmTransactionResponse>(`/wallet/transactions/${id}/confirm`, request);
  }
}

