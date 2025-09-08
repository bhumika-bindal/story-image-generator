An AI-powered application that transforms story ideas into illustrated narratives with beautiful book-themed interface.

## Features

- Generate 4-part stories (Introduction, Conflict, Climax, Resolution)
- AI-generated images for each story section
- Beautiful storybook interface with carousel display
- Download individual images or complete story collections
- Customizable story settings (genre, tone, audience)
- Responsive design for all devices

## Demo

Input: "A robot finds a flower in the desert"
Output: Complete illustrated story with 4 AI-generated images

## Quick Start

### Prerequisites

- Python 3.8+ 
- Node.js 16+
- 8GB+ RAM (16GB recommended)
- 15GB+ free disk space
- NVIDIA GPU (optional, for faster generation)

### One-Command Installation

```bash
git clone <your-repo-url>
cd ai-storytelling-app
chmod +x install_dependencies.sh
./install_dependencies.sh

# 1. Navigate to backend
cd backend

# 2. Create Python virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install --upgrade pip

# For GPU (NVIDIA):
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu118

# For CPU only:
pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cpu

# Install other packages:
pip install -r requirements.txt

# 4. Setup database
python manage.py makemigrations
python manage.py migrate

# 5. Create admin user (optional)
python manage.py createsuperuser

# 6. Start backend server
python manage.py runserver


# 1. Navigate to frontend (new terminal)
cd frontend

# 2. Install dependencies
npm install

# 3. Start frontend server
npm run dev