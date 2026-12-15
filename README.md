# CI/CD + Terraform без Docker: электронная библиотека

Учебный проект, который показывает полный цикл разработки и публикации веб-приложения **без Docker и без собственного сервера**.

**Стек:** HTML, CSS, JavaScript, Node.js (только для автотестов), GitHub Actions, Terraform, GitHub Pages.

## 1. Что умеет приложение

- Отображает каталог книг с демонстрационными записями.
- Ищет книги по названию, автору и жанру.
- Фильтрует каталог по жанру.
- Позволяет добавлять книги через форму.
- Считает общее количество книг, жанров и добавленных пользователем записей.
- Сохраняет пользовательские записи в `localStorage` браузера.

Это статическое веб-приложение: сервер Python, база данных и Docker не требуются. Данные сохраняются в браузере того устройства, на котором добавляются.

## 2. Архитектура проекта

```text
cicd-terraform-library-no-docker/
├── .github/workflows/
│   ├── ci.yml             # CI: автотесты + проверка Terraform
│   └── deploy.yml         # CD: публикация сайта на GitHub Pages
├── infra/
│   ├── terraform.tf       # GitHub repository + GitHub Pages
│   ├── variables.tf      # параметры репозитория
│   ├── outputs.tf        # ссылки на GitHub и опубликованный сайт
│   └── terraform.tfvars.example
├── site/
│   ├── index.html        # интерфейс
│   ├── style.css         # стили
│   ├── app-core.js       # логика каталога
│   ├── app.js            # работа с интерфейсом и localStorage
│   └── .nojekyll
└── tests/
    └── app-core.test.js  # автоматические тесты
```

## 3. Где здесь CI/CD

### CI — непрерывная интеграция

Workflow `CI - Test and Terraform validation` запускается при `push` в `main` и при создании `pull request` в `main`.

Он выполняет:
1. Устанавливает Node.js.
2. Запускает 8 автоматических тестов: стартовый каталог, валидация книги, проверка года, добавление записи, поиск, фильтрация и статистика.
3. Устанавливает Terraform.
4. Проверяет формат `.tf`-файлов (`terraform fmt -check`).
5. Инициализирует провайдер и проверяет конфигурацию (`terraform validate`).

Если проверка не проходит, GitHub Actions помечает CI как неуспешный.

### CD — непрерывная доставка и развёртывание

Workflow `CD - Deploy website to GitHub Pages` запускается после `push` в `main` или вручную из вкладки Actions.

Перед публикацией он снова запускает тесты. Затем загружает папку `site` как артефакт и публикует её на GitHub Pages. Сайт становится доступен по публичной ссылке.

## 4. Где здесь Terraform

Используется официальный Terraform provider `integrations/github`.

Terraform управляет двумя ресурсами:

| Ресурс | Что делает |
|---|---|
| `github_repository.project` | Создаёт публичный GitHub-репозиторий проекта и включает Issues |
| `github_repository_pages.site` | Включает GitHub Pages и режим публикации через GitHub Actions (`build_type = "workflow"`) |

Иными словами, Terraform настраивает инфраструктуру публикации сайта, а GitHub Actions доставляет в неё новую версию файлов.

## 5. Что установить

1. **Git:** <https://git-scm.com/downloads>
2. **Terraform CLI:** <https://developer.hashicorp.com/terraform/install>
3. **Node.js 22 LTS:** <https://nodejs.org/> — нужен для запуска тестов локально.
4. Аккаунт GitHub.

Docker, Python, Docker Desktop и облачный сервер не нужны.

Проверка установки в PowerShell:

```powershell
git --version
terraform version
node --version
npm --version
```

## 6. Локальный запуск сайта и тестов

Открой PowerShell в корневой папке проекта.

Запустить автотесты:

```powershell
node --test tests/*.test.js
```

Ожидаемый результат — `8` успешных тестов.

Открыть приложение можно напрямую: дважды нажать `site/index.html` или выполнить:

```powershell
start .\site\index.html
```

Поиск, фильтр, добавление книг и сохранение через `localStorage` будут работать в браузере.

## 7. Подготовка GitHub и Terraform

### Шаг 1. Создать токен GitHub

Terraform должен получить разрешение создавать репозиторий и менять настройки Pages.

1. Открыть GitHub → **Settings → Developer settings → Personal access tokens → Tokens (classic)**.
2. Нажать **Generate new token (classic)**.
3. Задать срок действия и разрешение `repo`.
4. Создать токен и скопировать его. GitHub показывает значение только один раз.
5. Не вставлять токен в `.tf`-файлы, README, Git или скриншоты.

Для Terraform провайдер читает токен из переменной окружения `GITHUB_TOKEN`.

### Шаг 2. Указать владельца репозитория

Скопировать пример файла переменных:

```powershell
Copy-Item .\infra\terraform.tfvars.example .\infra\terraform.tfvars
notepad .\infra\terraform.tfvars
```

В `github_owner` вписать свой GitHub username. Имя репозитория можно оставить `cicd-terraform-library`, если такого репозитория ещё нет в аккаунте.

### Шаг 3. Запустить Terraform

В том же окне PowerShell задать переменную токена. Подставить свой токен вместо текста в кавычках:

```powershell
$env:GITHUB_TOKEN = "ВАШ_GITHUB_TOKEN"
```

Затем выполнить команды:

```powershell
terraform -chdir=infra init
terraform -chdir=infra fmt -recursive
terraform -chdir=infra validate
terraform -chdir=infra plan
terraform -chdir=infra apply
```

Terraform покажет план. Для подтверждения создания ресурсов ввести `yes`.

Посмотреть результаты:

```powershell
terraform -chdir=infra output
```

Будут выведены адрес репозитория и адрес будущего сайта. Если Terraform сообщает, что имя уже занято, поменять `repository_name` в `infra/terraform.tfvars` на уникальное.

**Важно:** ресурс репозитория содержит `prevent_destroy = true`, чтобы случайная команда `terraform destroy` не удалила учебный репозиторий. Для удаления потребуется осознанно изменить это правило в конфигурации.

## 8. Отправить программу в созданный Terraform репозиторий

После `terraform apply` репозиторий уже создан. В корне проекта выполнить:

```powershell
git init
git add .
git commit -m "Initial CI CD Terraform project"
git branch -M main
git remote add origin https://github.com/ВАШ_GITHUB_USERNAME/cicd-terraform-library.git
git push -u origin main --force
```

Заменить `ВАШ_GITHUB_USERNAME` и имя репозитория на значения из `terraform.tfvars`. Здесь используется `--force`, потому что Terraform заранее создал новый репозиторий с начальным README (`auto_init = true`); команда заменяет только этот стартовый коммит файлами проекта. Использовать её нужно только для созданного под этот учебный проект пустого репозитория. Если Git просит авторизацию, войти в свой аккаунт GitHub обычным способом.

## 9. Проверить CI/CD на GitHub

1. Открыть созданный репозиторий на GitHub.
2. Перейти во вкладку **Actions**.
3. Открыть workflow `CI - Test and Terraform validation` и убедиться, что jobs `JavaScript tests` и `Terraform format and validation` завершились успешно.
4. Открыть workflow `CD - Deploy website to GitHub Pages` и дождаться публикации.
5. Открыть ссылку GitHub Pages из Terraform output или из **Settings → Pages**.

После каждого нового `git push` в `main` CI проверит код, а CD повторно опубликует сайт.

## 10. Как показать преподавателю

1. Открыть веб-сайт и показать каталог книг.
2. Найти книгу поиском и выбрать жанр.
3. Добавить новую книгу — показать обновлённую статистику.
4. Перейти в GitHub → Actions и показать CI с тестами и проверкой Terraform.
5. Показать успешный CD workflow и публичную ссылку на сайт.
6. Открыть папку `infra` и объяснить два ресурса Terraform: репозиторий и настройки Pages.
7. Для наглядной демонстрации изменить текст/название книги в `site/app-core.js` или интерфейс в `site/index.html`, сделать commit и `git push`. Показать повторный запуск CI/CD и обновлённую опубликованную страницу.

## 11. Что важно сказать о границах проекта

- Сайт статический, поэтому сервер не нужен.
- Каталог хранится в `localStorage`: данные локальны для конкретного браузера и не синхронизируются между разными устройствами.
- Публикация GitHub Pages публичная — не добавляйте реальные персональные данные.
- Terraform управляет настройками GitHub, а GitHub Actions собирает артефакт из статических файлов и публикует его.
