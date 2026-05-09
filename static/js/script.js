// DOM Elements
const topicInput = document.getElementById('topic');
const numQuestionsSlider = document.getElementById('numQuestions');
const questionCountSpan = document.getElementById('questionCount');
const difficultySelect = document.getElementById('difficulty');
const generateBtn = document.getElementById('generateBtn');
const resetBtn = document.getElementById('resetBtn');
const loadingElement = document.getElementById('loading');
const quizContent = document.getElementById('quizContent');
const quizResults = document.getElementById('quizResults');
const quizTopic = document.getElementById('quizTopic');
const quizStats = document.getElementById('quizStats');
const scorePercent = document.getElementById('scorePercent');
const scoreText = document.getElementById('scoreText');
const correctCount = document.getElementById('correctCount');
const incorrectCount = document.getElementById('incorrectCount');

// State
let currentQuiz = null;
let userAnswers = {};
let quizSubmitted = false;

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    // Update question count display
    numQuestionsSlider.addEventListener('input', function() {
        questionCountSpan.textContent = this.value;
    });
    
    // Generate quiz button click
    generateBtn.addEventListener('click', generateQuiz);
    
    // Reset quiz button click
    resetBtn.addEventListener('click', resetQuiz);
    
    // Set up sample topic
    topicInput.value = "Artificial Intelligence";
});

// Generate quiz using AI
async function generateQuiz() {
    const topic = topicInput.value.trim();
    const numQuestions = parseInt(numQuestionsSlider.value);
    const difficulty = difficultySelect.value;
    
    if (!topic) {
        alert('Please enter a topic for the quiz');
        topicInput.focus();
        return;
    }
    
    // Show loading state
    showLoading(true);
    quizContent.innerHTML = '';
    quizResults.style.display = 'none';
    
    // Update quiz metadata
    quizTopic.textContent = topic;
    quizStats.textContent = `${numQuestions} questions`;
    
    try {
        // Call backend API
        const response = await fetch('/api/generate-quiz', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                topic: topic,
                num_questions: numQuestions,
                difficulty: difficulty
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentQuiz = data.questions;
            userAnswers = {};
            quizSubmitted = false;
            displayQuiz(currentQuiz);
        } else {
            throw new Error(data.error || 'Failed to generate quiz');
        }
    } catch (error) {
        console.error('Error generating quiz:', error);
        alert(`Error: ${error.message}. Using sample questions instead.`);
        
        // Fallback to sample questions
        currentQuiz = getSampleQuestions(topic, numQuestions);
        userAnswers = {};
        quizSubmitted = false;
        displayQuiz(currentQuiz);
    } finally {
        showLoading(false);
    }
}

// Display quiz questions
function displayQuiz(questions) {
    quizContent.innerHTML = '';
    
    questions.forEach((question, index) => {
        const questionElement = createQuestionElement(question, index + 1);
        quizContent.appendChild(questionElement);
    });
    
    // Add submit button
    const submitButton = document.createElement('button');
    submitButton.className = 'btn-primary';
    submitButton.innerHTML = '<i class="fas fa-paper-plane"></i> Submit Quiz';
    submitButton.addEventListener('click', submitQuiz);
    quizContent.appendChild(submitButton);
}

// Create a single question element
function createQuestionElement(question, questionNumber) {
    const questionDiv = document.createElement('div');
    questionDiv.className = 'question-card';
    questionDiv.id = `question-${questionNumber}`;
    
    // Question header
    const headerDiv = document.createElement('div');
    headerDiv.className = 'question-header';
    
    const numberSpan = document.createElement('span');
    numberSpan.className = 'question-number';
    numberSpan.textContent = questionNumber;
    
    const textDiv = document.createElement('div');
    textDiv.className = 'question-text';
    textDiv.textContent = question.question;
    
    headerDiv.appendChild(numberSpan);
    headerDiv.appendChild(textDiv);
    
    // Options container
    const optionsDiv = document.createElement('div');
    optionsDiv.className = 'options-container';
    
    // Create option elements
    Object.entries(question.options).forEach(([letter, text]) => {
        const optionDiv = document.createElement('div');
        optionDiv.className = 'option';
        optionDiv.dataset.letter = letter;
        
        // Add click event
        optionDiv.addEventListener('click', () => selectOption(questionNumber, letter));
        
        const letterSpan = document.createElement('span');
        letterSpan.className = 'option-letter';
        letterSpan.textContent = letter;
        
        const textSpan = document.createElement('span');
        textSpan.className = 'option-text';
        textSpan.textContent = text;
        
        optionDiv.appendChild(letterSpan);
        optionDiv.appendChild(textSpan);
        optionsDiv.appendChild(optionDiv);
    });
    
    // Explanation (hidden initially)
    const explanationDiv = document.createElement('div');
    explanationDiv.className = 'explanation';
    
    const explanationTitle = document.createElement('h4');
    explanationTitle.innerHTML = '<i class="fas fa-lightbulb"></i> Explanation';
    
    const explanationText = document.createElement('p');
    explanationText.textContent = question.explanation;
    
    explanationDiv.appendChild(explanationTitle);
    explanationDiv.appendChild(explanationText);
    
    // Assemble question
    questionDiv.appendChild(headerDiv);
    questionDiv.appendChild(optionsDiv);
    questionDiv.appendChild(explanationDiv);
    
    return questionDiv;
}

// Select an option for a question
function selectOption(questionNumber, letter) {
    if (quizSubmitted) return;
    
    const questionDiv = document.getElementById(`question-${questionNumber}`);
    const options = questionDiv.querySelectorAll('.option');
    
    // Remove selected class from all options in this question
    options.forEach(option => {
        option.classList.remove('selected');
    });
    
    // Add selected class to clicked option
    const selectedOption = questionDiv.querySelector(`.option[data-letter="${letter}"]`);
    selectedOption.classList.add('selected');
    
    // Store user's answer
    userAnswers[questionNumber] = letter;
}

// Submit the quiz for grading
function submitQuiz() {
    if (!currentQuiz || quizSubmitted) return;
    
    let correct = 0;
    let total = currentQuiz.length;
    
    // Check each question
    currentQuiz.forEach((question, index) => {
        const questionNumber = index + 1;
        const userAnswer = userAnswers[questionNumber];
        const correctAnswer = question.correct_answer;
        const questionDiv = document.getElementById(`question-${questionNumber}`);
        
        // Show explanation
        const explanationDiv = questionDiv.querySelector('.explanation');
        explanationDiv.classList.add('show');
        
        // Mark correct/incorrect
        const options = questionDiv.querySelectorAll('.option');
        options.forEach(option => {
            const letter = option.dataset.letter;
            
            if (letter === correctAnswer) {
                option.classList.add('correct');
            }
            
            if (userAnswer === letter && userAnswer !== correctAnswer) {
                option.classList.add('incorrect');
            }
            
            // Disable further clicks
            option.style.pointerEvents = 'none';
        });
        
        // Count correct answers
        if (userAnswer === correctAnswer) {
            correct++;
        }
    });
    
    // Calculate score
    const scorePercentage = Math.round((correct / total) * 100);
    
    // Update results display
    scorePercent.textContent = `${scorePercentage}%`;
    scoreText.textContent = `${correct}/${total}`;
    correctCount.textContent = correct;
    incorrectCount.textContent = total - correct;
    
    // Show results
    quizResults.style.display = 'block';
    quizSubmitted = true;
    
    // Scroll to results
    quizResults.scrollIntoView({ behavior: 'smooth' });
}

// Reset the quiz
function resetQuiz() {
    currentQuiz = null;
    userAnswers = {};
    quizSubmitted = false;
    
    quizContent.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-file-alt"></i>
            <h3>No Quiz Yet</h3>
            <p>Enter a topic and click "Generate Quiz" to create your first AI-powered quiz!</p>
        </div>
    `;
    
    quizResults.style.display = 'none';
    quizTopic.textContent = 'No quiz generated yet';
    quizStats.textContent = '0 questions';
}

// Show/hide loading state
function showLoading(show) {
    if (show) {
        loadingElement.style.display = 'block';
        generateBtn.disabled = true;
        generateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Generating...';
    } else {
        loadingElement.style.display = 'none';
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<i class="fas fa-magic"></i> Generate Quiz';
    }
}

// Sample questions for fallback
function getSampleQuestions(topic, numQuestions) {
    return [
        {
            question: `What is the primary goal of ${topic}?`,
            options: {
                "A": "To mimic human intelligence",
                "B": "To process data faster than humans",
                "C": "To replace human workers",
                "D": "To create artistic content"
            },
            correct_answer: "A",
            explanation: `The primary goal of ${topic} is to create systems that can perform tasks that would normally require human intelligence, such as learning, reasoning, and problem-solving.`
        },
        {
            question: `Which of these is a key component of ${topic}?`,
            options: {
                "A": "Machine Learning",
                "B": "Database Management",
                "C": "Network Routing",
                "D": "User Interface Design"
            },
            correct_answer: "A",
            explanation: `Machine Learning is a fundamental component of ${topic} that enables systems to learn from data and improve their performance over time.`
        },
        {
            question: `What year did ${topic} become a recognized field of study?`,
            options: {
                "A": "1956",
                "B": "1975",
                "C": "1985",
                "D": "1995"
            },
            correct_answer: "A",
            explanation: `${topic} as a formal academic discipline was established in 1956 at the Dartmouth Conference, where the term "Artificial Intelligence" was coined.`
        },
        {
            question: `Which programming language is commonly used in ${topic} development?`,
            options: {
                "A": "Python",
                "B": "Java",
                "C": "C++",
                "D": "All of the above"
            },
            correct_answer: "D",
            explanation: `While Python is particularly popular in ${topic} due to its extensive libraries, many ${topic} systems are also developed in Java, C++, and other languages depending on the requirements.`
        },
        {
            question: `What is an example of ${topic} in everyday life?`,
            options: {
                "A": "Voice assistants like Siri or Alexa",
                "B": "Recommendation systems on Netflix",
                "C": "Email spam filters",
                "D": "All of the above"
            },
            correct_answer: "D",
            explanation: `${topic} is integrated into many everyday technologies including voice assistants, recommendation systems, spam filters, navigation apps, and more.`
        }
    ].slice(0, numQuestions);
}