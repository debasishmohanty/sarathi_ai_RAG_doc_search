import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { HttpClient } from "@angular/common/http";
import { ChatApiService } from "../services/chat-api.service";

interface ChatMessage {
  type: "user" | "bot" | "system";
  content: string;
  timestamp: Date;
}

@Component({
  selector: "app-website",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-container">
      <div class="header">
        <h1>🌐 Content Q&A & Summarizer</h1>
        <div class="status" [class.connected]="serverConnected">
          <span class="status-dot"></span>
          {{ serverConnected ? "Connected" : "Disconnected" }}
        </div>
      </div>

      <div class="main-content">
        <!-- Left Panel: Content Loader -->
        <div class="left-panel">
          <!-- URL Input Section -->
          <div class="input-section">
            <div class="input-mode-website">
              <h2>Load Website</h2>
              <div class="input-group">
                <input
                  type="url"
                  placeholder="https://example.com"
                  [(ngModel)]="urlInput"
                  (keyup.enter)="loadWebsite()"
                  [disabled]="isLoading"
                  class="url-input"
                />
                <button
                  (click)="loadWebsite()"
                  [disabled]="isLoading || !urlInput.trim()"
                  class="load-btn"
                >
                  {{ isLoading ? "Loading..." : "Load" }}
                </button>
              </div>
            </div>

            <!-- Error Message -->
            <div *ngIf="errorMessage" class="error-message">
              <span class="error-icon">⚠️</span>
              <span>{{ errorMessage }}</span>
              <button (click)="errorMessage = ''" class="error-close">✕</button>
            </div>

            <!-- Loaded Content Info -->
            <div *ngIf="contentLoaded" class="content-info">
              <div class="info-item">
                <span class="info-badge">📍 {{ hostname }}</span>
                <span *ngIf="ragModeEnabled" class="rag-badge">🔍 RAG Enabled</span>
                <span *ngIf="!ragModeEnabled" class="context-badge">📋 Context Mode</span>
              </div>
              <button (click)="generateSummary()" [disabled]="isLoading" class="summary-btn">
                📝 Generate Summary
              </button>
            </div>

            <!-- Summary Display -->
            <div *ngIf="showSummary && summary" class="summary-section">
              <div class="summary-header">
                <h3>📝 Summary</h3>
                <button (click)="showSummary = false" class="close-btn">✕</button>
              </div>
              <div class="summary-content">{{ summary }}</div>
            </div>

            <!-- Empty State -->
            <div *ngIf="!contentLoaded" class="empty-state-left">
              <div class="empty-icon">📄</div>
              <p>No content loaded</p>
              <p class="hint">Enter a URL above to load a website</p>
            </div>
          </div>
        </div>

        <!-- Right Panel: Chat -->
        <div class="right-panel" *ngIf="contentLoaded">
          <div class="chat-section">
            <!-- Messages -->
            <div class="messages">
              <div
                *ngFor="let message of messages"
                [class]="'message message-' + message.type"
              >
                <div class="message-content">{{ message.content }}</div>
                <div class="message-time">{{ message.timestamp | date: "HH:mm" }}</div>
              </div>
              <div *ngIf="isLoading" class="message message-system">
                <div class="message-content">🤔 Thinking...</div>
              </div>
            </div>

            <!-- Question Input -->
            <div class="input-group question-input">
              <textarea
                placeholder="Ask a question..."
                [(ngModel)]="questionInput"
                (keypress)="onKeyPress($event)"
                [disabled]="isLoading"
                rows="2"
                class="question-textarea"
              ></textarea>
              <button
                (click)="sendQuestion()"
                [disabled]="isLoading || !questionInput.trim()"
                class="send-btn"
              >
                {{ isLoading ? "..." : "Send" }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host {
      display: flex;
      height: 100%;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
    }

    .chat-container {
      display: flex;
      flex-direction: column;
      width: 100%;
      height: 100%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 20px 30px;
      background: rgba(0, 0, 0, 0.1);
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
    }

    .header h1 {
      margin: 0;
      color: white;
      font-size: 28px;
      font-weight: 700;
    }

    .status {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      color: #ffeb3b;
      font-size: 14px;
      font-weight: 500;
    }

    .status.connected { color: #4ade80; }

    .status-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #ffeb3b;
      animation: pulse 2s infinite;
    }

    .status.connected .status-dot { background: #4ade80; }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    .main-content {
      flex: 1;
      display: flex;
      gap: 20px;
      padding: 30px;
      overflow: hidden;
    }

    .left-panel {
      width: 35%;
      display: flex;
      flex-direction: column;
      overflow-y: auto;
    }

    .left-panel::-webkit-scrollbar { width: 6px; }
    .left-panel::-webkit-scrollbar-track { background: transparent; }
    .left-panel::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.2); border-radius: 3px; }

    .right-panel {
      flex: 1;
      display: flex;
      flex-direction: column;
      min-width: 0;
    }

    .input-section {
      background: white;
      padding: 20px;
      border-radius: 12px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      flex: 0 1 auto;
    }

    .input-section h2 {
      margin: 0 0 20px 0;
      font-size: 18px;
      color: #333;
    }

    .input-group {
      display: flex;
      gap: 10px;
    }

    .url-input {
      flex: 1;
      padding: 12px 16px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-size: 14px;
      transition: border-color 0.3s;
    }

    .url-input:focus { outline: none; border-color: #667eea; }
    .url-input:disabled { background: #f5f5f5; cursor: not-allowed; }

    .load-btn, .send-btn {
      padding: 12px 24px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s, box-shadow 0.2s;
    }

    .load-btn:hover:not(:disabled), .send-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
    }

    .load-btn:disabled, .send-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .content-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 15px;
      padding-top: 15px;
      border-top: 1px solid #e0e0e0;
      flex-wrap: wrap;
      gap: 10px;
    }

    .info-badge {
      display: inline-block;
      padding: 8px 12px;
      background: #f0f4ff;
      color: #667eea;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 500;
    }

    .rag-badge {
      display: inline-block;
      padding: 6px 12px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
    }

    .context-badge {
      display: inline-block;
      padding: 6px 12px;
      background: #e0e7ff;
      color: #4f46e5;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
    }

    .summary-btn {
      padding: 8px 16px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      transition: transform 0.2s;
    }

    .summary-btn:hover:not(:disabled) { transform: translateY(-2px); }
    .summary-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .summary-section {
      background: white;
      border-radius: 12px;
      margin-bottom: 15px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
    }

    .summary-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 15px;
      background: #f0f4ff;
      border-bottom: 1px solid #e0e0e0;
    }

    .summary-header h3 { margin: 0; color: #667eea; font-size: 16px; }

    .close-btn {
      background: none;
      border: none;
      font-size: 20px;
      color: #667eea;
      cursor: pointer;
      padding: 0;
      width: 30px;
      height: 30px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 4px;
      transition: background 0.2s;
    }

    .close-btn:hover { background: rgba(102, 126, 234, 0.1); }

    .summary-content {
      padding: 15px;
      color: #333;
      line-height: 1.6;
      max-height: 250px;
      overflow-y: auto;
      font-size: 14px;
      white-space: pre-wrap;
      word-wrap: break-word;
    }

    .empty-state-left {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 40px 20px;
      color: #999;
      text-align: center;
    }

    .empty-icon { font-size: 64px; margin-bottom: 20px; opacity: 0.8; }
    .empty-state-left p { margin: 8px 0; font-size: 16px; }
    .empty-state-left .hint { opacity: 0.7; font-size: 14px; }

    .error-message {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 16px;
      background: #fee;
      border: 1px solid #fcc;
      border-radius: 8px;
      color: #c33;
      font-size: 14px;
      margin-top: 15px;
    }

    .error-icon { font-size: 18px; }
    .error-close {
      margin-left: auto;
      background: none;
      border: none;
      color: #c33;
      cursor: pointer;
      font-size: 18px;
      padding: 0;
      width: 24px;
      height: 24px;
    }

    .chat-section {
      display: flex;
      flex-direction: column;
      flex: 1;
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
      min-height: 0;
    }

    .messages {
      flex: 1;
      padding: 20px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .messages::-webkit-scrollbar { width: 6px; }
    .messages::-webkit-scrollbar-track { background: transparent; }
    .messages::-webkit-scrollbar-thumb { background: #ccc; border-radius: 3px; }

    .message {
      display: flex;
      flex-direction: column;
      animation: slideIn 0.3s ease-out;
    }

    @keyframes slideIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .message-user { align-items: flex-end; }
    .message-bot { align-items: flex-start; }
    .message-system { align-items: center; }

    .message-content {
      max-width: 70%;
      padding: 12px 16px;
      border-radius: 10px;
      word-wrap: break-word;
      line-height: 1.5;
    }

    .message-user .message-content {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 10px 4px 10px 10px;
    }

    .message-bot .message-content {
      background: #f0f0f0;
      color: #333;
      border-radius: 4px 10px 10px 10px;
    }

    .message-system .message-content {
      background: #fff3cd;
      color: #856404;
      border-radius: 8px;
      text-align: center;
      font-size: 13px;
      padding: 10px 14px;
    }

    .message-time { font-size: 11px; color: #999; margin-top: 4px; padding: 0 4px; }

    .question-input {
      padding: 15px;
      border-top: 1px solid #e0e0e0;
      align-items: flex-end;
    }

    .question-textarea {
      flex: 1;
      padding: 12px;
      border: 2px solid #e0e0e0;
      border-radius: 8px;
      font-family: inherit;
      font-size: 14px;
      resize: none;
      transition: border-color 0.3s;
    }

    .question-textarea:focus { outline: none; border-color: #667eea; }
    .question-textarea:disabled { background: #f5f5f5; }

    @media (max-width: 768px) {
      .main-content { flex-direction: column; gap: 0; padding: 0; }
      .left-panel { width: 100%; max-height: 40vh; }
      .right-panel { width: 100%; min-height: 60vh; }
      .header { padding: 15px 20px; }
      .header h1 { font-size: 20px; }
      .message-content { max-width: 85%; }
      .url-input, .question-textarea { font-size: 16px; }
    }
  `,
})
export class WebsiteComponent implements OnInit {
  serverConnected = true;
  contentLoaded = false;
  urlInput = "";
  isLoading = false;
  hostname = "";
  ragModeEnabled = false;
  showSummary = false;
  summary = "";
  errorMessage = "";
  messages: ChatMessage[] = [];
  questionInput = "";
  sessionId = "";

  constructor(private chatApiService: ChatApiService, private http: HttpClient) {}

  ngOnInit() {
    this.checkServerHealth();
  }

  private checkServerHealth() {
    this.http.get("/api/health").subscribe({
      next: () => {
        this.serverConnected = true;
      },
      error: () => {
        this.serverConnected = false;
      },
    });
  }

  loadWebsite() {
    const url = this.urlInput.trim();
    if (!url) return;
    
    this.isLoading = true;
    this.errorMessage = "";
    
    this.chatApiService.loadWebsite(url).subscribe({
      next: (res) => {
        this.sessionId = res.sessionId;
        this.hostname = res.hostname;
        this.ragModeEnabled = res.ragMode ?? false;
        this.contentLoaded = true;
        this.messages = [];
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Failed to load website:", err);
        this.errorMessage = err.error?.error || err.message || "Failed to load website. Please check the URL and try again.";
        this.isLoading = false;
      },
    });
  }

  generateSummary() {
    if (!this.sessionId) return;
    this.isLoading = true;
    this.chatApiService.getSummary(this.sessionId).subscribe({
      next: (res) => {
        this.summary = res.summary;
        this.showSummary = true;
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Failed to generate summary:", err);
        this.isLoading = false;
      },
    });
  }

  sendQuestion() {
    const question = this.questionInput.trim();
    if (!question || !this.sessionId) return;

    this.messages.push({ type: "user", content: question, timestamp: new Date() });
    this.questionInput = "";
    this.isLoading = true;

    this.chatApiService.sendQuestion(this.sessionId, question).subscribe({
      next: (res) => {
        this.messages.push({ type: "bot", content: res.answer, timestamp: new Date() });
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Failed to send question:", err);
        this.messages.push({
          type: "system",
          content: "Error getting response. Please try again.",
          timestamp: new Date(),
        });
        this.isLoading = false;
      },
    });
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      this.sendQuestion();
    }
  }
}
