export interface IOwner {
    userId: string;
    firstName: string;
    username?: string;
    phone?: string;
    sessionName?: string;
}

export interface ISenderAccessHash {
    ownerId: string;
    accessHash: string;
}

export interface ISender {
    userId: string;
    username?: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    avatar?: string;
    isBot: boolean;
    accessHashes?: ISenderAccessHash[];
}

export interface IGroup {
    groupId: string;
    title: string;
    username?: string;
    type: 'group' | 'supergroup' | 'channel';
    membersCount?: number;
}

export interface IMessage {
    messageId: number;
    text: string;
    date: string | Date;
    hasMedia: boolean;
    mediaType?: 'photo' | 'video' | 'document' | 'voice' | 'none';
    replyToMessageId?: number;
    rawEntities?: any[];
}

export interface IBookedByUser {
    userId: string;
    firstName?: string;
    lastName?: string;
    username?: string;
}

export interface IInterestedUser {
    userId: string;
    firstName?: string;
    lastName?: string;
    username?: string;
    avatar?: string;
    name?: string;
}

export interface IOrder {
    _id?: string;
    owner: IOwner;
    sender: ISender;
    group: IGroup;
    message: IMessage;
    status: 'new' | 'booked' | 'processing' | 'confirmed' | 'cancelled' | 'completed';
    bookedBy?: string | null;
    bookedAt?: string | Date | null;
    bookedByUser?: IBookedByUser | null;
    bookPrice?: number;
    /** Noyob 5 xonali buyurtma raqami */
    orderNumber?: number | null;
    /** Qo'ng'iroq raqami (server: xabar matni → sender.phone) */
    callPhone?: string | null;
    /** Xabar/Telefon bosganlar soni */
    interestCount?: number;
    interestedUsers?: IInterestedUser[];
    /** Admin: admin userbot creator guruhi — guruhdan ban */
    canRestrictSender?: boolean;
    dedupeKey?: string | null;
    /** Bot orqali berilgan ovozli xabar (Telegram file_id) */
    botVoiceFileId?: string | null;
    botVoiceMediaPath?: string | null;
    /** Server: ovozli buyurtma */
    hasVoice?: boolean;
    /** Bot buyurtma — yo'lovchi «Shofyor topdim» bosganda */
    botContactHidden?: boolean;
    createdAt: string | Date;
    updatedAt: string | Date;
}
