from django.conf import settings
from django.http import FileResponse, Http404, HttpResponse
from django.urls import path, re_path

from accounts import views as accounts

from .views import catalogue, investigation, resolve

DIST = settings.BASE_DIR.parent / 'frontend' / 'dist'


def frontend(request):
    index = DIST / 'index.html'
    if not index.is_file():
        return HttpResponse('Build frontend with npm --prefix frontend ci and npm --prefix frontend run build, or open the Vite development server.', status=503)
    return FileResponse(index.open('rb'), content_type='text/html; charset=utf-8')


def asset(request, filename):
    folder = (DIST / 'assets').resolve()
    file = (folder / filename).resolve()
    if file.parent != folder or not file.is_file():
        raise Http404
    response = FileResponse(file.open('rb'))
    if file.suffix in {'.js', '.css'}:
        response.headers['Cache-Control'] = 'public, max-age=31536000, immutable'
    return response


def root_file(name, content_type):
    # Files Vite copies from frontend/public to the root of dist: the offline
    # mini-game and the service worker that shows it when the network is down.
    # Revalidated on every visit so a new deploy replaces them at once.
    def view(request):
        file = DIST / name
        if not file.is_file():
            raise Http404
        response = FileResponse(file.open('rb'), content_type=content_type)
        response.headers['Cache-Control'] = 'no-cache'
        return response
    return view


urlpatterns = [
    path('api/exhibits/', catalogue),
    path('api/investigation/', investigation),
    path('api/investigation/resolve/', resolve),
    path('api/account/', accounts.me),
    path('api/account/signup/', accounts.signup),
    path('api/account/login/', accounts.signin),
    path('api/account/logout/', accounts.signout),
    path('api/account/progress/', accounts.progress),
    path('api/account/delete/', accounts.delete_account),
    re_path(r'^assets/(?P<filename>[^/]+)$', asset),
    path('sw.js', root_file('sw.js', 'text/javascript; charset=utf-8')),
    path('offline.html', root_file('offline.html', 'text/html; charset=utf-8')),
    path('', frontend),
]
