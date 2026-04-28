# Introduction

This project is a transaction categorisation application which people run on their own computers. 

Below is a general introduction to the architecture of the project to date:
- Written in TypeScript.
- Has adapter layer architecture for reading in different types of bank statements with different schemas and filetypes etc.
- We interact with this by serving a website to localhost.
- The website shows us a summary of our spending in different categories. Standard categories come packaged with the application but we can add our own.
- Within the website there is also an uncategorized spending tab - with uncategorized itself being its own "special category". Within this tab we can categorize spending ourself.
- The application should persist transaction data to a local sqlite database and use drizzle as a type safe query builder on the backend.

