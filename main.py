from fastapi import FastAPI, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse(
        request=request, name="main.html"
    )

@app.get("/about-us", response_class=HTMLResponse)
async def about_us(request: Request):
    return templates.TemplateResponse(
        request=request, name="about-us.html"
    )


@app.get("/performances-and-originals", response_class=HTMLResponse)
async def about_us(request: Request):
    return templates.TemplateResponse(
        request=request, name="performance-and-originals.html"
    )