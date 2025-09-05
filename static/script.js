let currentQuestionIndex = 0;

document.addEventListener('DOMContentLoaded', () => {
    // Show the first question
    showQuestion(currentQuestionIndex);
});

function showQuestion(index) {
    // Hide all questions
    const allQuestions = document.querySelectorAll('.question');
    allQuestions.forEach((question) => question.style.display = 'none');

    // Show the current question
    const currentQuestion = document.getElementById(`question_${index + 1}`);
    if (currentQuestion) {
        currentQuestion.style.display = 'block';
    }
}

function nextQuestion() {
    const allQuestions = document.querySelectorAll('.question');
    const currentQuestion = allQuestions[currentQuestionIndex];
    const input = currentQuestion.querySelector('input');
    const errorMsg = currentQuestion.querySelector('.error-message');

    // Hide previous error message
    errorMsg.style.display = "none";
    errorMsg.innerText = "";

    if (input.type === 'radio') {
        const checked = currentQuestion.querySelector('input[type="radio"]:checked');
        if (!checked) {
            errorMsg.innerText = "Please select an option.";
            errorMsg.style.display = "block";
            return;
        }
    } else if (input.type === 'number') {
        const value = parseFloat(input.value);
        const featureName = input.name;

        const validationResult = validateNumericInput(featureName, value);
        if (!validationResult.valid) {
            errorMsg.innerText = validationResult.message;
            errorMsg.style.display = "block";
            return;
        }
    }

    // Proceed to next question
    if (currentQuestionIndex < allQuestions.length - 1) {
        currentQuestionIndex++;
        showQuestion(currentQuestionIndex);
    } else {
        const lastQuestion = document.getElementById(`question_${allQuestions.length}`);
        if (lastQuestion) {
            lastQuestion.style.display = 'none';
        }
        makePrediction();
    }
}

function prevQuestion() {
    const allQuestions = document.querySelectorAll('.question');
    // If you're at the result, go back to the last question
    if (currentQuestionIndex === allQuestions.length) {
        currentQuestionIndex = allQuestions.length - 1;
        showQuestion(currentQuestionIndex); // Show the last question again
    } else if (currentQuestionIndex > 0) {
        currentQuestionIndex--;
        showQuestion(currentQuestionIndex);
    }

    // Hide the result when going back to a previous question
    const resultEl = document.getElementById("result");
    resultEl.style.display = "none";
}

async function makePrediction() {
    const formData = new FormData(document.getElementById("predictionForm"));
    let features = {};

    for (let [key, value] of formData.entries()) {
        features[key] = parseFloat(value);
    }

    const response = await fetch("/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(features),
    });

    const data = await response.json();
    
    const resultEl = document.getElementById("result");
    resultEl.style.display = "block"; // Ensure the result is visible

    if (data.prediction !== undefined) {
        resultEl.innerText = `Prediction: ${data.prediction}`;
    } else {
        resultEl.innerText = `Error: ${data.error}`;
    }

    // Update the current question index to the last question
    currentQuestionIndex = document.querySelectorAll('.question').length;
}

function resetForm() {
    // Reset form inputs
    const inputs = document.querySelectorAll("input[type='number'], input[type='radio']");
    inputs.forEach(input => {
        input.value = ''; // Clear input fields
        if (input.type === 'radio') {
            input.checked = false; // Uncheck radio buttons
        }
    });

    // Hide result
    const resultEl = document.getElementById("result");
    resultEl.style.display = "none";
    
    // Reset the question index to 0 (the first question)
    currentQuestionIndex = 0;
    showQuestion(currentQuestionIndex);
}

function validateNumericInput(feature, value) {
    if (isNaN(value)) {
        return { valid: false, message: "Please enter a number." };
    }

    switch (feature) {
        case "BMI":
            if (value <= 0 || value > 100) {
                return { valid: false, message: "BMI should be greater than 0 and less than or equal to 100." };
            }
            break;
        case "GenHlth":
            if (![1, 2, 3, 4, 5].includes(value)) {
                return { valid: false, message: "GenHlth must be between 1 (excellent) and 5 (poor)." };
            }
            break;
        case "MentHlth":
        case "PhysHlth":
            if (value < 0 || value > 30) {
                return { valid: false, message: `${feature} must be between 0 and 30.` };
            }
            break;
        case "Age":
            if (value < 1 || value > 13) {
                return { valid: false, message: "Age must be between 1 and 13." };
            }
            break;
        case "Education":
            if (value < 1 || value > 6) {
                return { valid: false, message: "Education must be between 1 and 6." };
            }
            break;
        case "Income":
            if (![1, 2, 3, 4, 5, 6, 7, 8].includes(value)) {
                return { valid: false, message: "Income must be between 1 and 8." };
            }
            break;
    }

    return { valid: true };
}
