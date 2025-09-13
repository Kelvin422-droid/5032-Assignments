<<<<<<< HEAD
# FIT5032 - Week 3

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VSCode](https://code.visualstudio.com/) + [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```

### Lint with [ESLint](https://eslint.org/)

```sh
npm run lint
```
=======
# 5032-Assignments
This is used for FIT5032 project
>>>>>>> 5a7416ba09453fe6f6be74059942bc947d879ef1

# Firebase Rule of A1.3
This is the firebase rule that I implmented for A1.3:

```sh
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }
    function isSelf(uid) { return signedIn() && request.auth.uid == uid; }

    
    function isAdmin()  {
      return signedIn() &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    
    function isValidRating() {
      return request.resource.data.rating is number &&
             request.resource.data.rating >= 1 &&
             request.resource.data.rating <= 5;
    }

    
    function isCleanText(s, maxLen) {
      return s is string
             && s.size() <= maxLen
             && !s.matches('.*[<>`].*')
             && !s.matches('.*</?\\w+.*>.*');
    }

    
    function userAllowedKeys() {
      return ['username','email','age','gender','inAustralia','goals','createdAt','updatedAt','role'];
    }

    
    match /users/{uid} {
      allow read:   if isSelf(uid) || isAdmin();

      
      allow create: if isSelf(uid)
                    && request.resource.data.keys().hasOnly(userAllowedKeys())
                    && (!('role' in request.resource.data) || request.resource.data.role == 'user')
                    && isCleanText(request.resource.data.username, 30)
                    && (!('gender' in request.resource.data) || isCleanText(request.resource.data.gender, 20))
                    && (!('goals' in request.resource.data)  || isCleanText(request.resource.data.goals, 280));

      
      allow update: if (
                        (isSelf(uid)
                         && request.resource.data.diff(resource.data).changedKeys().hasOnly(userAllowedKeys())
                         && (
                              !('role' in request.resource.data.diff(resource.data).changedKeys())
                              || (!('role' in resource.data) && request.resource.data.role == 'user')
                            )
                         && (!('username' in request.resource.data) || isCleanText(request.resource.data.username, 30))
                         && (!('gender' in request.resource.data) || isCleanText(request.resource.data.gender, 20))
                         && (!('goals' in request.resource.data)  || isCleanText(request.resource.data.goals, 280))
                        )
                        || isAdmin()
                       );

      allow delete: if false;
    }

    
    match /items/{itemId} {
      allow read: if true;
      allow create, update: if signedIn();
      allow delete: if false;

      match /ratings/{uid} {
        allow read: if true;
        allow create, update: if isSelf(uid) && isValidRating();
        allow delete: if false;   
      }
    }
  }
}
```
