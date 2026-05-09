# AI Quiz Generator

An AI-powered quiz generator built with Python Flask and OpenAI API that creates custom multiple-choice quizzes on any topic.

## Features

- **AI-Powered Quiz Generation**: Uses OpenAI's GPT models to generate relevant quiz questions
- **Customizable Settings**: Choose topic, number of questions, and difficulty level
- **Interactive Quiz Interface**: Take the quiz with real-time answer selection
- **Instant Grading**: Get immediate feedback with scores and explanations
- **Responsive Design**: Works on desktop and mobile devices
- **Fallback System**: Includes sample questions if OpenAI API is unavailable

## Project Structure

```
ai-quiz-generator/
├── app.py                 # Flask application
├── requirements.txt       # Python dependencies
├── .env.example          # Environment variables template
├── README.md             # This file
├── templates/
│   └── index.html        # Main HTML template
└── static/
    ├── css/
    │   └── style.css     # Stylesheet
    └── js/
        └── script.js     # Frontend JavaScript
```

## Installation

1. **Clone or download the project**

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Set up OpenAI API key:**
   - Get an API key from [OpenAI Platform](https://platform.openai.com/api-keys)
   - Create a `.env` file in the project root:
   ```bash
   cp .env.example .env
   ```
   - Edit `.env` and add your OpenAI API key:
   ```
   OPENAI_API_KEY=your_api_key_here
   ```

4. **Run the application:**
   ```bash
   python app.py
   ```

5. **Open your browser and navigate to:**
   ```
   http://localhost:5000
   ```

## Usage

1. **Enter a topic** - Type any subject you want to learn about (e.g., "Python programming", "World History", "Biology")
2. **Adjust settings** - Use the slider to choose the number of questions (1-20) and select difficulty level
3. **Generate quiz** - Click "Generate Quiz" to create questions using AI
4. **Take the quiz** - Select answers for each multiple-choice question
5. **Submit and review** - Click "Submit Quiz" to see your score and explanations

## API Endpoints

- `GET /` - Serves the main application interface
- `POST /api/generate-quiz` - Generates quiz questions
  - Request body: `{"topic": "string", "num_questions": number, "difficulty": "easy|medium|hard"}`
  - Response: `{"success": true, "topic": "string", "questions": array}`

## Technologies Used

- **Backend**: Python Flask
- **AI Integration**: OpenAI GPT API
- **Frontend**: HTML5, CSS3, JavaScript (ES6)
- **Styling**: Custom CSS with responsive design
- **Dependencies**: Flask, Flask-CORS, OpenAI Python library, python-dotenv

## Configuration Options

- **OpenAI Model**: Currently uses `gpt-3.5-turbo` (can be changed in `app.py`)
- **Port**: Default is 5000 (change in `app.py` or `.env`)
- **Question Format**: Customizable in the `generate_quiz_with_openai` function

## Troubleshooting

### Common Issues

1. **OpenAI API Error**: 
   - Ensure your API key is valid and has sufficient credits
   - Check internet connection
   - The app will use sample questions as fallback

2. **Module Not Found**:
   - Run `pip install -r requirements.txt` to install all dependencies

3. **Port Already in Use**:
   - Change the port in `app.py` or stop other applications using port 5000

### Testing Without OpenAI API
The application includes a fallback system that provides sample questions if the OpenAI API is unavailable or returns an error.

## Future Enhancements

- [ ] User authentication and quiz history
- [ ] Export quizzes as PDF or JSON
- [ ] Multiple question types (true/false, fill-in-the-blank)
- [ ] Timer for timed quizzes
- [ ] Share quizzes with others
- [ ] Support for multiple AI models (Claude, Gemini, etc.)

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Acknowledgments

- Built with [OpenAI API](https://openai.com/api/)
- UI design inspired by modern educational platforms
- Icons from [Font Awesome](https://fontawesome.com/)
- Fonts from [Google Fonts](https://fonts.google.com/)