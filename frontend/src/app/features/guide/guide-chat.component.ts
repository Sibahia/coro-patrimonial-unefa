import { Component, ElementRef, OnInit, inject, signal, viewChild } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GuideService } from '../../core/guide.service';
import { ToastService } from '../../core/toast.service';
import { readableError } from '../../core/error';
import { GuideMessage, GuideSource } from '../../core/models';

interface ChatMessage extends GuideMessage {
  time: string;
}

@Component({
  selector: 'app-guide-chat',
  imports: [RouterLink],
  templateUrl: './guide-chat.component.html'
})
export class GuideChatComponent implements OnInit {
  private readonly guide = inject(GuideService);
  private readonly toast = inject(ToastService);
  private readonly scroller = viewChild<ElementRef<HTMLDivElement>>('scrollHost');

  readonly messages = signal<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        'Bienvenido al Centro Histórico de Coro. Soy tu guía inteligente: puedo recomendarte casonas, armar un recorrido según el tiempo que tengas o contarte la historia de una fachada. ¿Por dónde empezamos?',
      time: this.now()
    }
  ]);
  readonly input = signal('');
  readonly sending = signal(false);
  readonly language = signal<'es' | 'en'>('es');
  readonly sessionId = signal<string | null>(null);

  readonly prompts = [
    '¿Qué casonas puedo visitar?',
    'Tengo dos horas y me interesa la historia',
    '¿Dónde está la Plaza Mayor?',
    'Recomiéndame un recorrido corto'
  ];

  ngOnInit(): void {
    const saved = sessionStorage.getItem('prj16_guide_session');
    if (saved) this.sessionId.set(saved);
  }

  send(event?: Event, preset?: string): void {
    event?.preventDefault();
    const message = (preset ?? this.input()).trim();
    if (!message || this.sending()) return;

    this.messages.update((items) => [
      ...items,
      { role: 'user', content: message, time: this.now() }
    ]);
    this.input.set('');
    this.sending.set(true);
    this.scrollSoon();

    this.guide.chat(message, this.sessionId() ?? undefined, this.language()).subscribe({
      next: (reply) => {
        this.sessionId.set(reply.sessionId);
        sessionStorage.setItem('prj16_guide_session', reply.sessionId);
        this.messages.update((items) => [
          ...items,
          {
            role: 'assistant',
            content: reply.reply,
            sources: reply.sources,
            provider: reply.provider,
            time: this.now()
          }
        ]);
        this.sending.set(false);
        this.scrollSoon();
      },
      error: (error) => {
        this.sending.set(false);
        this.toast.error(readableError(error));
      }
    });
  }

  usePrompt(prompt: string): void {
    this.send(undefined, prompt);
  }

  onKeydown(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.send();
    }
  }

  newConversation(): void {
    sessionStorage.removeItem('prj16_guide_session');
    this.sessionId.set(null);
    this.messages.set([
      {
        role: 'assistant',
        content:
          'Conversación nueva. Pregúntame por un lugar, un tema o pide un plan de visita y lo armamos juntos.',
        time: this.now()
      }
    ]);
  }

  toggleLanguage(): void {
    this.language.update((value) => (value === 'es' ? 'en' : 'es'));
  }

  sourceIcon(source: GuideSource): string {
    if (source.entity === 'HeritageHouse') return 'bi-house-heart-fill';
    if (source.entity === 'TourRoute') return 'bi-signpost-split-fill';
    return 'bi-geo-alt-fill';
  }

  private now(): string {
    return new Intl.DateTimeFormat('es-VE', { hour: '2-digit', minute: '2-digit' }).format(new Date());
  }

  private scrollSoon(): void {
    setTimeout(() => {
      const host = this.scroller()?.nativeElement;
      if (host) host.scrollTop = host.scrollHeight;
    }, 60);
  }
}
