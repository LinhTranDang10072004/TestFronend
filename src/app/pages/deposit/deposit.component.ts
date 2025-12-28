import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { WalletService } from '../../services/wallet.service';
import { AuthService } from '../../services/auth.service';
import { Wallet, TopupResponse, QRCodeResponse } from '../../models/wallet.model';

@Component({
  selector: 'app-deposit',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './deposit.component.html',
  styleUrl: './deposit.component.css'
})
export class DepositComponent implements OnInit {
  depositForm: FormGroup;
  wallet = signal<Wallet | null>(null);
  topupResponse = signal<TopupResponse | null>(null);
  qrCode = signal<QRCodeResponse | null>(null);
  loading = signal(false);
  submitting = signal(false);
  loadingQR = signal(false);
  error = signal('');
  success = signal('');
  showInstructions = signal(false);

  // Quick amount buttons
  quickAmounts = [100000, 200000, 500000, 1000000, 2000000, 5000000];

  constructor(
    private fb: FormBuilder,
    private walletService: WalletService,
    public authService: AuthService
  ) {
    this.depositForm = this.fb.group({
      amount: [0, [Validators.required, Validators.min(1000)]],
      note: ['']
    });
  }

  ngOnInit(): void {
    this.loadWallet();
  }

  loadWallet(): void {
    this.loading.set(true);
    this.walletService.getWallet().subscribe({
      next: (wallet) => {
        this.wallet.set(wallet);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error loading wallet:', err);
        this.error.set(err.error?.message || 'Không thể tải thông tin ví');
        this.loading.set(false);
      }
    });
  }

  setQuickAmount(amount: number): void {
    this.depositForm.patchValue({ amount });
  }

  onSubmit(): void {
    if (this.depositForm.valid) {
      this.submitting.set(true);
      this.error.set('');
      this.success.set('');
      this.topupResponse.set(null);
      this.qrCode.set(null);
      this.showInstructions.set(false);

      const amount = this.depositForm.value.amount;
      
      // Tạo transaction topup
      this.walletService.topup({
        amount: amount,
        paymentMethod: 'bank_transfer',
        bank: 'mb',
        note: this.depositForm.value.note
      }).subscribe({
        next: (response) => {
          this.topupResponse.set(response);
          this.showInstructions.set(true);
          this.submitting.set(false);
          
          // Load QR code
          this.loadQRCode(amount, response.transaction.referenceCode);
        },
        error: (err) => {
          console.error('Error creating topup:', err);
          this.error.set(err.error?.message || 'Tạo giao dịch nạp tiền thất bại. Vui lòng thử lại.');
          this.submitting.set(false);
        }
      });
    }
  }

  loadQRCode(amount: number, referenceCode: string): void {
    this.loadingQR.set(true);
    this.walletService.getQRCode(amount, referenceCode, 'mb').subscribe({
      next: (qr) => {
        this.qrCode.set(qr);
        this.loadingQR.set(false);
      },
      error: (err) => {
        console.error('Error loading QR code:', err);
        this.loadingQR.set(false);
        // QR code không bắt buộc, chỉ log error
      }
    });
  }

  copyReferenceCode(): void {
    const refCode = this.topupResponse()?.instructions.referenceCode;
    if (refCode) {
      navigator.clipboard.writeText(refCode).then(() => {
        this.success.set('Đã copy mã chuyển khoản!');
        setTimeout(() => this.success.set(''), 3000);
      }).catch(err => {
        console.error('Failed to copy:', err);
        this.error.set('Không thể copy mã. Vui lòng copy thủ công.');
      });
    }
  }

  copyAccountNumber(): void {
    const accountNumber = this.topupResponse()?.instructions.accountNumber;
    if (accountNumber) {
      navigator.clipboard.writeText(accountNumber).then(() => {
        this.success.set('Đã copy số tài khoản!');
        setTimeout(() => this.success.set(''), 3000);
      }).catch(err => {
        console.error('Failed to copy:', err);
      });
    }
  }

  resetForm(): void {
    this.depositForm.reset({ amount: 0, note: '' });
    this.topupResponse.set(null);
    this.qrCode.set(null);
    this.showInstructions.set(false);
    this.error.set('');
    this.success.set('');
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('vi-VN').format(amount) + '₫';
  }
}

