"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppHeader } from "@/components/AppHeader";
import { PhraseHelperIcon } from "@/components/AppIcons";
import { BigButton } from "@/components/BigButton";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { CustomWordDialog } from "@/components/CustomWordDialog";
import { FavoritesSection } from "@/components/FavoritesSection";
import { MessageBar } from "@/components/MessageBar";
import { PhraseConsentDialog } from "@/components/PhraseConsentDialog";
import { PhraseHelperDialog } from "@/components/PhraseHelperDialog";
import { VoiceMessageDialog } from "@/components/VoiceMessageDialog";
import { WordBoard } from "@/components/WordBoard";
import type { Locale } from "@/lib/i18n/dictionaries";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import {
  checkPhraseAvailability,
  getCachedPhraseAvailability,
} from "@/lib/phraseClient";
import { useSettings } from "@/lib/SettingsProvider";
import { MAIN_CONTENT_ID } from "@/lib/skipToContent";
import {
  isSpeechSupported,
  prepareSpeech,
  speak,
  stopSpeaking,
} from "@/lib/speech";
import type { BuiltinWordId, CategoryId } from "@/lib/vocabulary";
import {
  addCustomWord,
  addFavorite,
  appendBuiltinWord,
  appendCustomWord,
  clearMessage,
  cloneTokens,
  deleteCustomWord,
  deleteFavorite,
  formatMessage,
  removeLastToken,
  removeTokenAt,
  updateCustomWord,
  updateFavorite,
  type CustomWord,
  type CustomWordErrorReason,
  type FavoriteMessage,
} from "@/lib/voiceBoard";
import {
  createEmptyVoiceState,
  loadVoiceState,
  saveVoiceState,
  type VoiceState,
} from "@/lib/voiceStorage";

type StatusKey =
  | "favoriteSaved"
  | "favoriteUpdated"
  | "favoriteDuplicate"
  | "favoriteDeleted"
  | "wordAdded"
  | "wordUpdated"
  | "wordDeleted";

type PendingDelete =
  | { kind: "favorite"; id: string; preview: string }
  | { kind: "customWord"; id: string; preview: string };

type CustomWordModalState =
  | { mode: "add"; word: null }
  | { mode: "edit"; word: CustomWord };

export function MyVoiceScreen() {
  const { locale, dictionary } = useLocale();
  const { settings, setPhraseHelperConsent } = useSettings();
  const [voiceState, setVoiceState] = useState<VoiceState>(
    createEmptyVoiceState,
  );
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryId>("basics");
  const [editingFavoriteId, setEditingFavoriteId] = useState<string | null>(
    null,
  );
  const [storageFailed, setStorageFailed] = useState(false);
  const [statusKey, setStatusKey] = useState<StatusKey | null>(null);

  const [dialogMessage, setDialogMessage] = useState<string | null>(null);
  const [dialogLocale, setDialogLocale] = useState<Locale>(locale);
  const [dialogSpeechUnavailable, setDialogSpeechUnavailable] = useState(false);

  const [phraseHelperAvailable, setPhraseHelperAvailable] = useState(false);
  const [phraseConsentOpen, setPhraseConsentOpen] = useState(false);
  const [phraseHelperOpen, setPhraseHelperOpen] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(
    null,
  );
  const [customWordModal, setCustomWordModal] =
    useState<CustomWordModalState | null>(null);
  const [customWordError, setCustomWordError] =
    useState<CustomWordErrorReason | null>(null);

  const composerRef = useRef<HTMLElement | null>(null);
  const messageDialogTriggerRef = useRef<HTMLButtonElement | null>(null);
  const confirmDialogTriggerRef = useRef<HTMLButtonElement | null>(null);
  const customWordTriggerRef = useRef<HTMLButtonElement | null>(null);
  const phraseHelperTriggerRef = useRef<HTMLButtonElement | null>(null);
  const consentTransitionToHelperRef = useRef(false);
  const helperTransitionToMessageRef = useRef(false);

  useEffect(() => {
    const loaded = loadVoiceState();
    setVoiceState(loaded.state);
    if (!loaded.ok) {
      setStorageFailed(true);
    }
  }, []);

  useEffect(() => {
    const cleanup = prepareSpeech();
    return () => {
      cleanup();
      stopSpeaking();
    };
  }, []);

  useEffect(() => {
    const cached = getCachedPhraseAvailability();
    if (cached?.available) {
      setPhraseHelperAvailable(true);
      return;
    }

    const controller = new AbortController();
    void checkPhraseAvailability({ signal: controller.signal }).then(
      (result) => {
        if (!controller.signal.aborted && result.available) {
          setPhraseHelperAvailable(true);
        }
      },
    );

    return () => {
      controller.abort();
    };
  }, []);

  const persistNextState = useCallback((nextState: VoiceState) => {
    setVoiceState(nextState);
    const saved = saveVoiceState(nextState);
    if (!saved.ok) {
      setStorageFailed(true);
    }
  }, []);

  const speakOrShowFallback = useCallback(
    (text: string, trigger: HTMLButtonElement | null) => {
      if (!text) {
        return;
      }

      if (trigger) {
        messageDialogTriggerRef.current = trigger;
      }

      if (!isSpeechSupported()) {
        setDialogLocale(locale);
        setDialogMessage(text);
        setDialogSpeechUnavailable(true);
        return;
      }

      // Speak synchronously inside the click gesture so iOS Safari allows audio output.
      const result = speak(text, locale, {
        voiceId: settings.voiceByLocale[locale],
        rate: settings.speechRate,
        onError: () => {
          setDialogLocale(locale);
          setDialogMessage(text);
          setDialogSpeechUnavailable(true);
        },
      });

      if (!result.ok) {
        setDialogLocale(locale);
        setDialogMessage(text);
        setDialogSpeechUnavailable(true);
      }
    },
    [locale, settings.speechRate, settings.voiceByLocale],
  );

  const formattedMessage = formatMessage(voiceState.message, locale);
  const selectedWords = useMemo(
    () =>
      voiceState.message.map((token) =>
        token.type === "builtin"
          ? dictionary.voice.words[token.id]
          : token.text,
      ),
    [voiceState.message, dictionary.voice.words],
  );

  const handleAddBuiltinWord = (wordId: BuiltinWordId) => {
    setStatusKey(null);
    persistNextState({
      ...voiceState,
      message: appendBuiltinWord(voiceState.message, wordId),
    });
  };

  const handleAddCustomWordToMessage = (text: string) => {
    setStatusKey(null);
    persistNextState({
      ...voiceState,
      message: appendCustomWord(voiceState.message, text),
    });
  };

  const handleRemoveToken = (index: number) => {
    setStatusKey(null);
    persistNextState({
      ...voiceState,
      message: removeTokenAt(voiceState.message, index),
    });
  };

  const handleDeleteLast = () => {
    setStatusKey(null);
    persistNextState({
      ...voiceState,
      message: removeLastToken(voiceState.message),
    });
  };

  const handleClearAll = () => {
    setStatusKey(null);
    persistNextState({
      ...voiceState,
      message: clearMessage(),
    });
  };

  const handleSpeakMessage = (trigger: HTMLButtonElement) => {
    speakOrShowFallback(formattedMessage, trigger);
  };

  const handleShowMessage = (trigger: HTMLButtonElement) => {
    if (!formattedMessage) {
      return;
    }
    messageDialogTriggerRef.current = trigger;
    setDialogLocale(locale);
    setDialogMessage(formattedMessage);
    setDialogSpeechUnavailable(!isSpeechSupported());
  };

  const handleOpenPhraseHelper = (trigger: HTMLButtonElement) => {
    if (voiceState.message.length === 0) {
      return;
    }
    phraseHelperTriggerRef.current = trigger;
    if (!settings.phraseHelperConsent) {
      setPhraseConsentOpen(true);
      return;
    }
    setPhraseHelperOpen(true);
  };

  const handleAcceptPhraseConsent = () => {
    setPhraseHelperConsent(true);
    consentTransitionToHelperRef.current = true;
    setPhraseConsentOpen(false);
    setPhraseHelperOpen(true);
  };

  const handleClosePhraseConsent = useCallback(() => {
    setPhraseConsentOpen(false);
    if (consentTransitionToHelperRef.current) {
      consentTransitionToHelperRef.current = false;
      return;
    }
    const trigger = phraseHelperTriggerRef.current;
    phraseHelperTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    }
  }, []);

  const handleClosePhraseHelper = useCallback(() => {
    setPhraseHelperOpen(false);
    if (helperTransitionToMessageRef.current) {
      helperTransitionToMessageRef.current = false;
      return;
    }
    const trigger = phraseHelperTriggerRef.current;
    phraseHelperTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    }
  }, []);

  const handleSelectProposedPhrase = (
    optionText: string,
    optionLocale: Locale,
  ) => {
    messageDialogTriggerRef.current = phraseHelperTriggerRef.current;
    helperTransitionToMessageRef.current = true;
    setPhraseHelperOpen(false);
    setDialogLocale(optionLocale);
    setDialogMessage(optionText);

    if (!isSpeechSupported()) {
      setDialogSpeechUnavailable(true);
      return;
    }

    setDialogSpeechUnavailable(false);
    // Speak synchronously inside the click gesture so iOS Safari allows audio output.
    const result = speak(optionText, optionLocale, {
      voiceId: settings.voiceByLocale[optionLocale],
      rate: settings.speechRate,
      onError: () => {
        setDialogSpeechUnavailable(true);
      },
    });
    if (!result.ok) {
      setDialogSpeechUnavailable(true);
    }
  };

  const handleSpeakInsideDialog = () => {
    if (!dialogMessage) {
      return;
    }
    if (!isSpeechSupported()) {
      setDialogSpeechUnavailable(true);
      return;
    }
    const result = speak(dialogMessage, dialogLocale, {
      voiceId: settings.voiceByLocale[dialogLocale],
      rate: settings.speechRate,
      onError: () => {
        setDialogSpeechUnavailable(true);
      },
    });
    if (!result.ok) {
      setDialogSpeechUnavailable(true);
    }
  };

  const handleCloseMessageDialog = useCallback(() => {
    stopSpeaking();
    setDialogMessage(null);
    setDialogSpeechUnavailable(false);

    const trigger = messageDialogTriggerRef.current;
    messageDialogTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    }
  }, []);

  const handleSaveAsFavorite = () => {
    const result = addFavorite(voiceState.favorites, voiceState.message);
    if (!result.ok) {
      if (result.reason === "duplicate") {
        setStatusKey("favoriteDuplicate");
      }
      return;
    }
    persistNextState({
      ...voiceState,
      favorites: result.favorites,
    });
    setStatusKey("favoriteSaved");
  };

  const handleSaveFavoriteChanges = () => {
    if (!editingFavoriteId) {
      return;
    }
    const result = updateFavorite(
      voiceState.favorites,
      editingFavoriteId,
      voiceState.message,
    );
    if (!result.ok) {
      if (result.reason === "duplicate") {
        setStatusKey("favoriteDuplicate");
      }
      return;
    }
    persistNextState({
      ...voiceState,
      favorites: result.favorites,
    });
    setEditingFavoriteId(null);
    setStatusKey("favoriteUpdated");
  };

  const handleCancelEditFavorite = () => {
    setEditingFavoriteId(null);
    setStatusKey(null);
  };

  const handleDismissStatus = () => {
    setStatusKey(null);
    composerRef.current?.focus({ preventScroll: true });
  };

  const handleSpeakFavorite = (
    favorite: FavoriteMessage,
    trigger: HTMLButtonElement,
  ) => {
    const text = formatMessage(favorite.tokens, locale);
    speakOrShowFallback(text, trigger);
  };

  const handleEditFavorite = (favorite: FavoriteMessage) => {
    setStatusKey(null);
    setEditingFavoriteId(favorite.id);
    persistNextState({
      ...voiceState,
      message: cloneTokens(favorite.tokens),
    });
    composerRef.current?.focus();
    if (typeof window !== "undefined") {
      window.scrollTo(0, 0);
    }
  };

  const handleRequestDeleteFavorite = (
    favorite: FavoriteMessage,
    trigger: HTMLButtonElement,
  ) => {
    confirmDialogTriggerRef.current = trigger;
    setPendingDelete({
      kind: "favorite",
      id: favorite.id,
      preview: formatMessage(favorite.tokens, locale),
    });
  };

  const handleOpenAddCustomWord = (trigger: HTMLButtonElement) => {
    customWordTriggerRef.current = trigger;
    setCustomWordError(null);
    setCustomWordModal({ mode: "add", word: null });
  };

  const handleOpenEditCustomWord = (
    word: CustomWord,
    trigger: HTMLButtonElement,
  ) => {
    customWordTriggerRef.current = trigger;
    setCustomWordError(null);
    setCustomWordModal({ mode: "edit", word });
  };

  const handleCloseCustomWordDialog = useCallback(() => {
    setCustomWordModal(null);
    setCustomWordError(null);

    const trigger = customWordTriggerRef.current;
    customWordTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    }
  }, []);

  const handleSubmitCustomWord = (rawText: string) => {
    if (!customWordModal) {
      return;
    }

    if (customWordModal.mode === "add") {
      const result = addCustomWord(voiceState.customWords, rawText);
      if (!result.ok) {
        setCustomWordError(result.reason);
        return;
      }
      persistNextState({
        ...voiceState,
        customWords: result.words,
      });
      setStatusKey("wordAdded");
      // Closing via state lets the dialog close first and then restore focus in onClose.
      setCustomWordModal(null);
      setCustomWordError(null);
      return;
    }

    const result = updateCustomWord(
      voiceState.customWords,
      customWordModal.word.id,
      rawText,
    );
    if (!result.ok) {
      if (result.reason !== "not_found") {
        setCustomWordError(result.reason);
      }
      return;
    }
    persistNextState({
      ...voiceState,
      customWords: result.words,
    });
    setStatusKey("wordUpdated");
    setCustomWordModal(null);
    setCustomWordError(null);
  };

  const handleRequestDeleteCustomWord = (
    word: CustomWord,
    trigger: HTMLButtonElement,
  ) => {
    confirmDialogTriggerRef.current = trigger;
    setPendingDelete({
      kind: "customWord",
      id: word.id,
      preview: word.text,
    });
  };

  const handleCloseConfirmDialog = useCallback(() => {
    setPendingDelete(null);

    const trigger = confirmDialogTriggerRef.current;
    confirmDialogTriggerRef.current = null;
    if (trigger && trigger.isConnected) {
      trigger.focus();
    } else {
      composerRef.current?.focus();
    }
  }, []);

  const handleConfirmDelete = () => {
    if (!pendingDelete) {
      return;
    }

    if (pendingDelete.kind === "favorite") {
      persistNextState({
        ...voiceState,
        favorites: deleteFavorite(voiceState.favorites, pendingDelete.id),
      });
      if (editingFavoriteId === pendingDelete.id) {
        setEditingFavoriteId(null);
      }
      setStatusKey("favoriteDeleted");
    } else {
      persistNextState({
        ...voiceState,
        customWords: deleteCustomWord(voiceState.customWords, pendingDelete.id),
      });
      setStatusKey("wordDeleted");
    }

    // Closing via state triggers dialog.close(), which fires onClose after leaving top-layer.
    setPendingDelete(null);
  };

  const statusText = (() => {
    switch (statusKey) {
      case "favoriteSaved":
        return dictionary.voice.favorites.savedStatus;
      case "favoriteUpdated":
        return dictionary.voice.favorites.updatedStatus;
      case "favoriteDuplicate":
        return dictionary.voice.favorites.duplicateStatus;
      case "favoriteDeleted":
        return dictionary.voice.favorites.deletedStatus;
      case "wordAdded":
        return dictionary.voice.customWords.addedStatus;
      case "wordUpdated":
        return dictionary.voice.customWords.updatedStatus;
      case "wordDeleted":
        return dictionary.voice.customWords.deletedStatus;
      default:
        return null;
    }
  })();

  const customWordErrorText = (() => {
    switch (customWordError) {
      case "empty":
        return dictionary.voice.customWords.errorEmpty;
      case "too_long":
        return dictionary.voice.customWords.errorTooLong;
      case "duplicate":
        return dictionary.voice.customWords.errorDuplicate;
      default:
        return null;
    }
  })();

  const isMessageEmpty = voiceState.message.length === 0;

  return (
    <div className="leafi-app-shell leafi-app-shell-with-nav mx-auto flex min-h-dvh w-full max-w-4xl flex-col gap-2.5 sm:gap-4">
      <AppHeader />

      <main
        id={MAIN_CONTENT_ID}
        tabIndex={-1}
        className="flex min-w-0 flex-1 flex-col gap-3 sm:gap-4"
      >
        <h1 className="sr-only">{dictionary.voice.pageTitle}</h1>

        {storageFailed ? (
          <p
            role="status"
            className="leafi-tone-peach leafi-tone-card rounded-2xl border-l-4 border-l-accent px-4 py-3 text-base font-medium leading-relaxed text-ink break-words"
          >
            {dictionary.voice.storageUnavailable}
          </p>
        ) : null}

        <MessageBar
          tokens={voiceState.message}
          formattedMessage={formattedMessage}
          composerRef={composerRef}
          onRemoveToken={handleRemoveToken}
          onSpeak={handleSpeakMessage}
          onDeleteLast={handleDeleteLast}
        />

        {phraseHelperAvailable ? (
          <BigButton
            variant="secondary"
            disabled={isMessageEmpty}
            onClick={(event) => handleOpenPhraseHelper(event.currentTarget)}
            className="w-full gap-2"
          >
            <PhraseHelperIcon className="h-5 w-5" />
            <span>{dictionary.voice.phraseHelper.button}</span>
          </BigButton>
        ) : null}

        {editingFavoriteId !== null ? (
          <section
            aria-label={dictionary.voice.composer.editingFavoriteNotice}
            className="leafi-tone-peach leafi-tone-card flex flex-col gap-2.5 rounded-3xl border-l-4 border-l-accent p-3.5"
          >
            <p className="text-base font-bold text-ink break-words">
              {dictionary.voice.composer.editingFavoriteNotice}
            </p>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2">
              <BigButton
                variant="primary"
                disabled={isMessageEmpty}
                onClick={handleSaveFavoriteChanges}
                className="w-full px-3 py-2"
              >
                {dictionary.voice.composer.saveFavoriteChanges}
              </BigButton>
              <BigButton
                variant="secondary"
                onClick={handleCancelEditFavorite}
                className="w-full px-3 py-2"
              >
                {dictionary.voice.composer.cancelFavoriteEdit}
              </BigButton>
            </div>
          </section>
        ) : null}

        <WordBoard
          selectedCategory={selectedCategory}
          customWords={voiceState.customWords}
          onSelectCategory={setSelectedCategory}
          onAddBuiltinWord={handleAddBuiltinWord}
          onAddCustomWordToMessage={handleAddCustomWordToMessage}
          onOpenAddCustomWord={handleOpenAddCustomWord}
          onOpenEditCustomWord={handleOpenEditCustomWord}
          onOpenDeleteCustomWord={handleRequestDeleteCustomWord}
        />

        <section
          aria-label={dictionary.voice.composer.moreActionsLabel}
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,9rem),1fr))] gap-2"
        >
          <BigButton
            variant="secondary"
            disabled={isMessageEmpty}
            onClick={(event) => handleShowMessage(event.currentTarget)}
            className="w-full px-3 py-2"
          >
            {dictionary.voice.composer.show}
          </BigButton>
          <BigButton
            variant="secondary"
            disabled={isMessageEmpty}
            onClick={handleClearAll}
            className="w-full px-3 py-2"
          >
            {dictionary.voice.composer.clearAll}
          </BigButton>
          {editingFavoriteId === null ? (
            <BigButton
              variant="secondary"
              disabled={isMessageEmpty}
              onClick={handleSaveAsFavorite}
              className="w-full px-3 py-2"
            >
              {dictionary.voice.composer.saveFavorite}
            </BigButton>
          ) : null}
        </section>

        <FavoritesSection
          favorites={voiceState.favorites}
          editingFavoriteId={editingFavoriteId}
          onSpeakFavorite={handleSpeakFavorite}
          onEditFavorite={handleEditFavorite}
          onDeleteFavorite={handleRequestDeleteFavorite}
        />

        <div className={statusText ? "leafi-sticky-status sticky z-30" : "sr-only"}>
          <div
            className={
              statusText
                ? "leafi-tone-sage leafi-tone-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border-l-4 border-l-primary p-3"
                : undefined
            }
          >
            <p
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className={
                statusText
                  ? "min-w-0 flex-1 px-1.5 text-base font-semibold leading-snug text-ink break-words"
                  : undefined
              }
            >
              {statusText ?? ""}
            </p>
            {statusText ? (
              <BigButton
                variant="secondary"
                onClick={handleDismissStatus}
                className="shrink-0 px-4 py-2"
              >
                {dictionary.voice.composer.dismissStatus}
              </BigButton>
            ) : null}
          </div>
        </div>
      </main>

      <footer className="border-t border-border-soft pt-4 pb-2">
        <p className="text-sm leading-relaxed text-ink-muted break-words">
          {dictionary.voice.attribution.prefix}
          <a
            href="https://mulberrysymbols.org"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover"
          >
            {dictionary.voice.attribution.symbolsName}
          </a>
          {dictionary.voice.attribution.authorSeparator}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary underline underline-offset-2 hover:text-primary-hover"
          >
            {dictionary.voice.attribution.licenseName}
          </a>
        </p>
      </footer>

      <VoiceMessageDialog
        messageText={dialogMessage}
        speechUnavailable={dialogSpeechUnavailable}
        onSpeak={handleSpeakInsideDialog}
        onClose={handleCloseMessageDialog}
      />

      <PhraseConsentDialog
        isOpen={phraseConsentOpen}
        onAccept={handleAcceptPhraseConsent}
        onClose={handleClosePhraseConsent}
      />

      <PhraseHelperDialog
        isOpen={phraseHelperOpen}
        words={selectedWords}
        formattedMessage={formattedMessage}
        initialLanguage={locale}
        onSelectOption={handleSelectProposedPhrase}
        onClose={handleClosePhraseHelper}
      />

      <ConfirmDialog
        isOpen={pendingDelete !== null}
        title={
          pendingDelete?.kind === "customWord"
            ? dictionary.voice.customWords.confirmDeleteTitle
            : dictionary.voice.favorites.confirmDeleteTitle
        }
        itemPreview={pendingDelete?.preview ?? ""}
        confirmLabel={
          pendingDelete?.kind === "customWord"
            ? dictionary.voice.customWords.confirmDeleteAction
            : dictionary.voice.favorites.confirmDeleteAction
        }
        cancelLabel={dictionary.voice.favorites.cancelAction}
        onConfirm={handleConfirmDelete}
        onClose={handleCloseConfirmDialog}
      />

      <CustomWordDialog
        mode={customWordModal?.mode ?? null}
        initialText={customWordModal?.word?.text ?? ""}
        errorMessage={customWordErrorText}
        onSubmit={handleSubmitCustomWord}
        onClearError={() => setCustomWordError(null)}
        onClose={handleCloseCustomWordDialog}
      />
    </div>
  );
}
