import {css, html, LitElement} from "lit";
import {state} from "lit/decorators.js";
import './spectrum.ts';
import {type Flashcard, FlashcardController} from "./fetching/flashcards.ts";
import typographyStyles from "@spectrum-web-components/styles/typography.js";

interface Result {
    flashcard: Flashcard;
    correct: boolean;
    selectedIndex: number;
}

class AppRoot extends LitElement {
    private flashcardController = new FlashcardController(this);

    @state()
    private currentIndex = 0;

    @state()
    private results: Result[] = [];

    @state()
    private selectedIndex: number | null = null;

    static styles = [typographyStyles, css`
        sp-theme {
            height: 100%;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
        }
        
        .content{
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 1rem;
            width: min(100%, 40rem);
            padding: 0 1rem;
            box-sizing: border-box;
        }

        .choices-locked {
            pointer-events: none;
        }

        .choices {
            width: 100%;
            justify-content: center;
        }

        .choice-button {
            flex: 1 1 12rem;
            flex-shrink: 1;
            min-inline-size: 0;
            max-inline-size: 100%;
            --mod-button-min-width: 0;
            --mod-button-max-inline-size: 100%;
            --mod-button-text-align: center;
            --mod-button-text-align-with-icon: center;
        }

        .feedback {
            margin: 0;
            font-weight: 600;
        }

        .feedback-correct {
            color: #0a7d2f;
        }

        .feedback-wrong {
            color: #c9252d;
        }

        .feedback-slot {
            min-height: 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .action-slot {
            min-height: 2rem;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .choice-correct {
            --mod-button-background-color-default: #0a7d2f;
            --mod-button-background-color-hover: #0a7d2f;
            --mod-button-background-color-down: #0a7d2f;
            --mod-button-background-color-focus: #0a7d2f;
            --mod-button-border-color-default: transparent;
            --mod-button-border-color-hover: transparent;
            --mod-button-border-color-down: transparent;
            --mod-button-border-color-focus: transparent;
            --mod-button-content-color-default: #ffffff;
            --mod-button-content-color-hover: #ffffff;
            --mod-button-content-color-down: #ffffff;
            --mod-button-content-color-focus: #ffffff;
        }
    `];

    private get currentFlashcard() {
        return this.flashcardController.flashcards.at(this.currentIndex);
    }

    public render() {
        const flashcards = this.flashcardController.flashcards;
        const flashcard = this.currentFlashcard;

        if (flashcards.length === 0) {
            return html`
                <sp-theme color="light" scale="medium" system="spectrum">
                    <div class="content">
                        <h2>Loading flashcards...</h2>
                    </div>
                </sp-theme>
            `;
        }

        if (!flashcard) {
            const correctAnswers = this.results.filter((result) => result.correct).length;
            return html`
                <sp-theme color="light" scale="medium" system="spectrum">
                    <div class="content">
                        <h2>Finished 🎉</h2>
                        <p>${correctAnswers}/${this.results.length} correct</p>
                    </div>
                </sp-theme>
            `;
        }

        return html`
            <sp-theme color="light" scale="medium" system="spectrum">
                <div class="content">
                    <h2>${flashcard.question}</h2>
                    <sp-button-group class=${this.selectedIndex === null ? "choices" : "choices choices-locked"}>
                        ${flashcard.choices.map((choice, index) => html`
                            <sp-button
                                    class=${this.getChoiceClass(index, flashcard.correctIndex)}
                                    variant=${this.getChoiceVariant(index, flashcard.correctIndex)}
                                    @click=${() => this.selectOption(index)}
                            >${choice}</sp-button>
                        `)}
                    </sp-button-group>
                    <div class="feedback-slot">
                        ${this.selectedIndex === null
                                ? null
                                : html`<p class=${this.isSelectionCorrect(flashcard.correctIndex) ? "feedback feedback-correct" : "feedback feedback-wrong"}>
                                    ${this.isSelectionCorrect(flashcard.correctIndex) ? "Correct ✅" : "Wrong ❌"}
                                </p>`}
                    </div>
                    <div class="action-slot">
                        ${this.selectedIndex === null
                                ? null
                                : html`<sp-button variant="accent" @click=${this.goToNextCard}>
                                    ${this.currentIndex < flashcards.length - 1 ? "Next" : "Finish"}
                                </sp-button>`}
                    </div>
                </div>
            </sp-theme>
        `
    }

    public selectOption(index: number) {
        const flashcard = this.currentFlashcard;
        if (!flashcard || this.selectedIndex !== null) {
            return;
        }

        this.selectedIndex = index;
        this.results = [...this.results, {
            selectedIndex: index,
            correct: index === flashcard.correctIndex,
            flashcard
        }];
    }

    private getChoiceVariant(index: number, correctIndex: number) {
        if (this.selectedIndex === null) {
            return "primary";
        }

        if (index === this.selectedIndex) {
            return index === correctIndex ? "primary" : "negative";
        }

        return "primary";
    }

    private getChoiceClass(index: number, correctIndex: number) {
        const classes = ["choice-button"];
        if (this.selectedIndex !== null && index === correctIndex) {
            classes.push("choice-correct");
        }

        return classes.join(" ");
    }

    private isSelectionCorrect(correctIndex: number) {
        return this.selectedIndex === correctIndex;
    }

    private goToNextCard = () => {
        if (this.selectedIndex === null) {
            return;
        }

        this.currentIndex++;
        this.selectedIndex = null;
    };
}

window.customElements.define('app-root', AppRoot);
