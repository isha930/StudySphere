import { HubConnection, HubConnectionBuilder, HubConnectionState, LogLevel } from "@microsoft/signalr";
import { useAuthStore } from "@/store/auth-store";
import type { Message, TypingEvent } from "@/types/study-room";

type MessageHandler = (message: Message) => void;
type UsersHandler = (roomId: string, users: string[]) => void;
type TypingHandler = (payload: TypingEvent) => void;

class StudyRoomSocket {
  private connection: HubConnection | null = null;
  private messageHandler?: MessageHandler;
  private usersHandler?: UsersHandler;
  private typingHandler?: TypingHandler;

  private getHubUrl() {
    const base = import.meta.env.VITE_API_BASE_URL as string;
    const apiRoot = base.replace(/\/api\/?$/i, "");
    return `${apiRoot}/hubs/study-room`;
  }

  async connect() {
    if (this.connection && (this.connection.state === HubConnectionState.Connected || this.connection.state === HubConnectionState.Connecting)) {
      return;
    }

    this.connection = new HubConnectionBuilder()
      .withUrl(this.getHubUrl(), {
        accessTokenFactory: () => useAuthStore.getState().accessToken ?? "",
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build();

    this.connection.on("MessageReceived", (payload: Message) => {
      this.messageHandler?.(payload);
    });
    this.connection.on("OnlineUsersUpdated", (roomId: string, users: string[]) => {
      this.usersHandler?.(roomId, users);
    });
    this.connection.on("TypingUpdated", (payload: TypingEvent) => {
      this.typingHandler?.(payload);
    });

    await this.connection.start();
  }

  async disconnect() {
    if (!this.connection) {
      return;
    }
    await this.connection.stop();
    this.connection = null;
  }

  onMessage(handler: MessageHandler) {
    this.messageHandler = handler;
  }

  onUsers(handler: UsersHandler) {
    this.usersHandler = handler;
  }

  onTyping(handler: TypingHandler) {
    this.typingHandler = handler;
  }

  async joinRoom(roomId: string) {
    if (!this.connection) {
      await this.connect();
    }
    await this.connection?.invoke("JoinRoom", roomId);
  }

  async leaveRoom(roomId: string) {
    await this.connection?.invoke("LeaveRoom", roomId);
  }

  async sendMessage(roomId: string, content: string) {
    await this.connection?.invoke("SendMessage", roomId, content);
  }

  async setTyping(roomId: string, isTyping: boolean) {
    await this.connection?.invoke("SetTyping", roomId, isTyping);
  }
}

export const studyRoomSocket = new StudyRoomSocket();
