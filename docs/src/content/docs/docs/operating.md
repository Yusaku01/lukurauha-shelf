---
title: Inviting people
description: How to invite family or friends to use your lukurauha shelf server.
---

Accounts on lukurauha shelf are invite-only. Generate an invite link from the EmDash admin dashboard and send it to each person. The `Subscriber` role is sufficient to use the shelf.

## Requirements

- A deployed server ([Self-hosting](/docs/self-hosting/)) with an admin account for `/_emdash/admin`
- The invitee's email address

## Create an invite link

1. Sign in to `/_emdash/admin`.
2. Open **Users** in the sidebar and click **Invite User**.
3. Enter the invitee's email address.
4. Change **Role** from the default **Author** to **Subscriber**.
5. Click **Send Invite**. When no email provider is configured, EmDash shows a link-created confirmation screen where you can copy the invite URL to share manually.

Invite links expire after 7 days and can only be used once. Generate a new invite if a link expires.

## Accept an invite

The invited user opens the link, registers a passkey to complete sign-in, and navigates back to `/` to access their private shelf.

:::caution
Remind people before they upload anything that stored books live in your server's database, where the server operator can technically read them (see [Books and data storage](/docs/data/)).
:::
